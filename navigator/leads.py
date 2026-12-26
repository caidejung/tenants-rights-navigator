"""Extract research candidates from local HUD pages without contacting providers."""

import argparse
import hashlib
import json
import re
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

from .references import HUD

TOPICS = re.compile(
    r"\b(?:tenants?|renters?|rent(?:al)? (?:relief|assistance)|evictions?|legal (?:help|aid|services|assistance)|landlords?|fair housing|housing discrimination|housing court|security deposits?|mediation|housing counseling|emergency shelter)\b",
    re.I,
)


class Links(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.url = ""
        self.parts: list[str] = []
        self.candidates: dict[str, str] = {}

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag == "a":
            self.parts = []
            self.url = (dict(attrs).get("href") or "").strip()

    def handle_data(self, data: str) -> None:
        if self.url:
            self.parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag != "a" or not self.url:
            return
        url, self.url = self.url, ""
        label = " ".join("".join(self.parts).split())
        if not TOPICS.search(label) or len(label) > 180 or len(url) > 1500:
            return
        parsed = urlsplit(url)
        if (
            parsed.scheme == "https"
            and parsed.hostname
            and parsed.username is None
            and not parsed.query
            and not re.search(r"[\s\\]", url)
            and not (parsed.hostname == "hud.gov" or parsed.hostname.endswith(".hud.gov"))
        ):
            self.candidates.setdefault(url, label)


def extract(page: str) -> dict[str, str]:
    parser = Links()
    parser.feed(page)
    parser.close()
    return parser.candidates


def packet(code: str, raw: bytes, retrieved: date) -> dict[str, object]:
    state = next(ref for ref in HUD if ref.area == code)
    page = raw.decode("utf-8")
    name = state.title.removesuffix(" housing resources")
    if not re.search(r"<h1[^>]*>\s*" + re.escape(name) + r"\s*(?:Homepage)?\s*</h1>", page, re.I):
        raise ValueError("HUD page and selected state disagree")
    candidates = extract(page)
    if not candidates:
        raise ValueError("No research candidates found")
    return dict(
        state=code,
        source=state.url,
        retrieved=retrieved.isoformat(),
        sha256=hashlib.sha256(raw).hexdigest(),
        status="unverified",
        links=sorted(candidates),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("code", choices=[ref.area for ref in HUD])
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("retrieved", type=date.fromisoformat)
    args = parser.parse_args()
    print(json.dumps(packet(args.code, args.snapshot.read_bytes(), args.retrieved), indent=2))
