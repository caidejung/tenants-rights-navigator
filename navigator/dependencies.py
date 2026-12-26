"""A clean poll cannot clear an earlier change. Only fresh evidence can."""

from datetime import datetime, timedelta
from urllib.parse import urldefrag

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .content import Content
from .models import SourceCheck
from .monitor import URLS

MAX_AGE = timedelta(hours=48)


def check_status(latest: SourceCheck | None, now: datetime) -> str:
    if latest is None:
        return "pending"
    if latest.outcome != "unavailable" and now - latest.observed > MAX_AGE:
        return "stale"
    return latest.outcome


def observations(db: Session, now: datetime) -> dict[str, tuple[SourceCheck, datetime | None]]:
    changes = dict(
        db.execute(
            select(SourceCheck.url, func.max(SourceCheck.observed))
            .where(SourceCheck.outcome == "changed", SourceCheck.observed <= now)
            .group_by(SourceCheck.url)
        )
        .tuples()
        .all()
    )
    return {
        row.url: (row, changes.get(row.url))
        for row in db.scalars(
            select(SourceCheck)
            .where(SourceCheck.observed <= now)
            .distinct(SourceCheck.url)
            .order_by(SourceCheck.url, SourceCheck.observed.desc())
        )
    }


def validate_sources(
    item: Content, checks: dict[str, tuple[SourceCheck, datetime | None]], now: datetime
) -> None:
    for source in item.sources:
        url = urldefrag(str(source.url)).url
        if url not in URLS:
            continue
        if url not in checks:
            raise ValueError("Source has no baseline")
        latest, changed = checks[url]
        if (
            latest.digest is None
            or check_status(latest, now) == "stale"
            or (changed and source.retrieved <= changed)
        ):
            raise ValueError("Source needs reassessment")
