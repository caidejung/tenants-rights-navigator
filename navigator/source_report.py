"""Inspect monitoring gaps and recent changes without reading tenant or editorial data."""

import argparse
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from .db import engine
from .dependencies import check_status, observations
from .monitor import URLS
from .register import latest


def alerts(db: Session, now: datetime, since: datetime) -> list[str]:
    checks = observations(db)
    messages = []
    if not latest(db, now).documents:
        messages.append("Check the HUD publication feed")
    for url in URLS:
        row, change = checks.get(url, (None, None))
        status = check_status(row, now)
        if status in {"stale", "pending", "unavailable"}:
            messages.append(f"{status} {url}")
        if change and change >= since:
            messages.append(f"changed {change.isoformat()} {url}")
    return messages


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, default=7, choices=range(1, 366), metavar="1–365")
    args = parser.parse_args()
    now = datetime.now(UTC)
    with Session(engine()) as db:
        findings = alerts(db, now, now - timedelta(days=args.days))
        for finding in findings:
            print(finding)
        raise SystemExit(1 if findings else 0)
