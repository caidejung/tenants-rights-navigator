"""Inspect fixed public sources. The worker never follows user-provided destinations."""

import argparse
import hashlib
import html
import re
import time
from datetime import UTC, datetime
from http.client import HTTPException
from typing import Any, NamedTuple
from urllib.parse import urldefrag
from urllib.request import HTTPRedirectHandler, Request, build_opener

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .db import engine
from .models import SourceCheck
from .references import INDEX
from .register import refresh

MAX_BYTES = 8 * 1024 * 1024
URLS = sorted({urldefrag(r.url).url for r in INDEX})


class Snapshot(NamedTuple):
    digest: str
    currency: str | None
    credits: list[str] | None = None


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args: Any, **kwargs: Any) -> None:
        return None


def observe(url: str) -> Snapshot:
    if url not in URLS:
        raise ValueError("Unknown publisher")
    with build_opener(NoRedirect()).open(
        Request(url, headers={"User-Agent": "TenantRightsNavigator/1.0 (public source review)"}),
        timeout=12,
    ) as response:
        body = response.read(MAX_BYTES + 1)
        if response.status != 200 or len(body) > MAX_BYTES or len(body) < 512:
            raise ValueError("Unexpected response")
    return fingerprint(url, body)


def fingerprint(url: str, body: bytes) -> Snapshot:
    credits = None
    currency = None
    if ".pdf" in url:
        if not body.startswith(b"%PDF-"):
            raise ValueError("Missing document")
    else:
        page = body.decode("utf-8")
        if url.startswith("https://uscode.house.gov/"):
            marker = re.search(r'<span class="lawsInEffect">([^<]+)</span>', page)
            title, section = url.rstrip("/").split("/")[-2:]
            if not marker or f">{title[1:]} U.S.C. {section[1:]}<" not in page:
                raise ValueError("Missing citation")
            currency = html.unescape(marker[1])
            start = page.index('id="sourcecredit"')
            credit = page[start : page.index("</p>", start)]
            credits = list(
                dict.fromkeys(re.findall(r"Pub\. L\. ([0-9]{1,3}-[0-9]{1,4})\b", credit))
            )
            if not credits:
                raise ValueError("Missing public law reference")
            page = page[
                page.index('class="statutory-body-container"') : page.index('id="sourcecredit"')
            ]
            for ref in INDEX:
                base, anchor = urldefrag(ref.url)
                if base == url and anchor and f'id="{anchor}"' not in page:
                    raise ValueError("Missing pinpoint")
        else:
            if not any(
                ref.title.lower() in page.lower() or ref.citation.lower() in page.lower()
                for ref in INDEX
                if ref.url == url
            ):
                raise ValueError("Unexpected page")
        page = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", page, flags=re.I | re.S)
        text = " ".join(html.unescape(re.sub("<[^>]+>", " ", page)).split())
        if not text:
            raise ValueError("Empty text")
        body = text.encode()
    return Snapshot(hashlib.sha256(body).hexdigest(), currency, credits)


def record(db: Session, url: str, result: Snapshot | None) -> str:
    prior = db.scalar(
        select(SourceCheck)
        .where(SourceCheck.url == url, SourceCheck.digest.is_not(None))
        .order_by(SourceCheck.observed.desc())
        .limit(1)
    )
    digest, currency, credits = result or (None, None, None)
    outcome = (
        "unavailable"
        if not digest
        else "initial"
        if not prior
        else "unchanged"
        if prior.digest == digest and (prior.credits is None or prior.credits == credits)
        else "changed"
    )
    db.add(
        SourceCheck(
            url=url,
            observed=datetime.now(UTC),
            outcome=outcome,
            digest=digest,
            currency=currency,
            credits=credits,
        )
    )
    return outcome


def scan() -> None:
    refresh()
    for url in URLS:
        try:
            result = observe(url)
        except (OSError, ValueError, HTTPException):
            result = None
        with Session(engine()) as db, db.begin():
            print(url, record(db, url, result), flush=True)
        time.sleep(0.5)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--daily", action="store_true")
    args = parser.parse_args()
    while True:
        try:
            scan()
        except SQLAlchemyError:
            if not args.daily:
                raise
            print("Database unavailable. Retrying in 15 minutes.", flush=True)
            time.sleep(900)
            continue
        if not args.daily:
            break
        time.sleep(86400)
