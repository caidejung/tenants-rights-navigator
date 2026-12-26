"""List current editorial work without exposing payloads or operator notes."""

from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import engine
from .dependencies import observations, validate_sources
from .editorial import check_scope, decode, history
from .models import Edition
from .staff import require


def register(db: Session, now: datetime) -> list[tuple[str, str, str, int, str]]:
    require(db, "reader", {"*"})
    rows = db.scalars(
        select(Edition)
        .distinct(Edition.kind, Edition.key)
        .order_by(Edition.kind, Edition.key, Edition.version.desc())
    )
    result = []
    checks = observations(db, now)
    for row in rows:
        events = history(db, row)
        due = events["verify"].due if "verify" in events else None
        if "withdraw" in events:
            status = "withdrawn"
        elif "dispute" in events:
            status = "disputed"
        elif due and due <= now:
            status = "overdue"
        else:
            status = next(
                (s for s in ("verify", "approve", "publish") if s not in events), "published"
            )
            try:
                check_scope(db, row.key, decode.validate_python(row.payload))
                validate_sources(decode.validate_python(row.payload), checks, now)
            except ValueError:
                status = "blocked"
        result.append(
            (due.astimezone(UTC).isoformat() if due else "", row.kind, row.key, row.version, status)
        )
    return sorted(result)


if __name__ == "__main__":
    with Session(engine()) as db:
        now = datetime.now(UTC)
        for due, kind, key, version, status in register(db, now):
            flag = (
                "due soon"
                if due and now < datetime.fromisoformat(due) <= now + timedelta(days=7)
                else ""
            )
            print(kind, key, version, status, due, flag)
