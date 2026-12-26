"""Local review report for globally authorized editorial readers."""

import argparse
import json
from collections import Counter, defaultdict
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .db import engine
from .models import Edition, Program, Signal
from .queue import register
from .staff import require


def report(db: Session, now: datetime, days: int = 7) -> dict[str, Any]:
    require(db, "reader", {"*"})
    workload = register(db, now)
    duplicates: dict[tuple[str, str], list[str]] = defaultdict(list)
    for item in db.scalars(
        select(Program).where(Program.withdrawn_at.is_(None)).order_by(Program.key)
    ):
        signature = (item.operator, " ".join(item.title.casefold().split()))
        duplicates[signature].append(item.key)
    upcoming = []
    revisions = []
    for due, kind, key, version, status in workload:
        if (
            due
            and status not in ("withdrawn", "disputed")
            and now < datetime.fromisoformat(due) <= now + timedelta(days=days)
        ):
            upcoming.append(dict(kind=kind, key=key, version=version, due=due))
        if version > 1:
            before = db.get(Edition, (kind, key, version - 1))
            after = db.get(Edition, (kind, key, version))
            if before and after:
                fields = sorted(
                    k
                    for k in before.payload.keys() | after.payload.keys()
                    if before.payload.get(k) != after.payload.get(k)
                )
                revisions.append(dict(kind=kind, key=key, version=version, changed_fields=fields))
    return dict(
        as_of=now.isoformat(),
        counts=Counter(row[-1] for row in workload),
        due_soon=upcoming,
        possible_duplicates=[keys for keys in duplicates.values() if len(keys) > 1],
        revisions=revisions,
        open_reports=db.scalar(
            select(func.count()).select_from(Signal).where(Signal.resolved.is_(None))
        ),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, choices=range(1, 366), default=7, metavar="1–365")
    args = parser.parse_args()
    with Session(engine()) as session:
        print(json.dumps(report(session, datetime.now(UTC), args.days), indent=2))
