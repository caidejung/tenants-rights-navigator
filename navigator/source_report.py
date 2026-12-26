"""Inspect monitoring gaps and recent changes without reading tenant or editorial data."""

import argparse
import json
import sys
from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .db import engine
from .dependencies import check_status, observations
from .models import RegisterSnapshot
from .monitor import URLS
from .register import latest


def alerts(db: Session, now: datetime, since: datetime) -> list[str]:
    checks = observations(db, now)
    messages = []
    if not latest(db, now).documents:
        messages.append("Check the HUD publication feed")
    successful = select(RegisterSnapshot).where(
        RegisterSnapshot.documents.is_not(None), RegisterSnapshot.observed <= now
    )
    before = db.scalar(
        successful.where(RegisterSnapshot.observed < since)
        .order_by(RegisterSnapshot.observed.desc())
        .limit(1)
    )
    window = db.scalars(
        successful.where(RegisterSnapshot.observed >= since).order_by(RegisterSnapshot.observed)
    )
    seen = {
        doc["document_number"]: doc
        for doc in (before.documents if before and before.documents else [])
    }
    previous = set(seen)
    for snapshot in window:
        current = {doc["document_number"] for doc in snapshot.documents or []}
        if previous and current and current.isdisjoint(previous):
            messages.append(f"Check HUD publication continuity at {snapshot.observed.isoformat()}")
        for doc in snapshot.documents or []:
            number = doc["document_number"]
            if previous and seen.get(number) != doc:
                label = "revised" if number in seen else "new"
                messages.append(f"{label} HUD {doc['type']} {number} {doc['pdf_url']}")
            seen[number] = doc
        previous = current
    for url in URLS:
        row, change = checks.get(url, (None, None))
        status = check_status(row, now)
        if status in {"stale", "pending", "unavailable"}:
            messages.append(f"{status} {url}")
        if change and since <= change <= now:
            messages.append(f"changed {change.isoformat()} {url}")
    return messages


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, default=7, choices=range(1, 366), metavar="1–365")
    parser.add_argument(
        "--json", action="store_true", help="Write a JSON report to standard output"
    )
    args = parser.parse_args(argv)
    now = datetime.now(UTC)
    since = now - timedelta(days=args.days)
    try:
        with Session(engine()) as db:
            findings = alerts(db, now, since)
    except SQLAlchemyError:
        print(
            "Could not read monitoring records. Check database connectivity and migrations.",
            file=sys.stderr,
        )
        return 2
    if args.json:
        print(
            json.dumps({"since": since.isoformat(), "as_of": now.isoformat(), "findings": findings})
        )
    else:
        for finding in findings:
            print(finding)
    return 1 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())
