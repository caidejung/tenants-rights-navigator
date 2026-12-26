"""Resolve visibility from the latest submission and its exact decision chain."""

from collections.abc import Iterator
from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .content import Content, validate_window
from .dependencies import observations, validate_sources
from .editorial import check_scope, decode
from .models import Decision, Edition


def publication_time(db: Session) -> datetime:
    instant: datetime = db.execute(select(func.clock_timestamp())).scalar_one()
    return instant


def visible(
    db: Session, kind: str, key: str | None = None
) -> Iterator[tuple[Edition, Content, Decision]]:
    condition = Edition.kind == kind
    if key is not None:
        condition = condition & (Edition.key == key)
    heads = (
        select(Edition.key, func.max(Edition.version).label("version"))
        .where(condition)
        .group_by(Edition.key)
        .subquery()
    )
    rows = (
        select(Edition, Decision)
        .join(heads, (heads.c.key == Edition.key) & (heads.c.version == Edition.version))
        .join(Decision)
        .where(condition)
        .order_by(Edition.key)
    )
    groups: dict[Edition, dict[str, Decision]] = {}
    for row, event in db.execute(rows):
        groups.setdefault(row, {})[event.action] = event
    now = publication_time(db)
    checks = observations(db, now)
    for row, events in groups.items():
        if set(events) != {"verify", "approve", "publish"}:
            continue
        check = events["verify"]
        if not check.due or any(e.actor == row.author for e in events.values()):
            continue
        if (
            not row.submitted
            <= check.at
            <= events["approve"].at
            <= events["publish"].at
            <= now
            < check.due
        ):
            continue
        try:
            item = decode.validate_python(row.payload)
            if item.kind != kind:
                continue
            validate_window(item, check.at, check.due)
            validate_sources(item, checks, now)
            check_scope(db, row.key, item)
        except ValueError:
            continue
        yield row, item, check
