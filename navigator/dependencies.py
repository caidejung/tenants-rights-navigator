"""A clean poll cannot clear an earlier change. Only fresh evidence can."""

from datetime import datetime, timedelta
from urllib.parse import urldefrag

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .content import Content
from .models import SourceCheck
from .monitor import URLS


def observations(db: Session) -> dict[str, tuple[SourceCheck, datetime | None]]:
    changes = dict(
        db.execute(
            select(SourceCheck.url, func.max(SourceCheck.observed))
            .where(SourceCheck.outcome == "changed")
            .group_by(SourceCheck.url)
        )
        .tuples()
        .all()
    )
    return {
        row.url: (row, changes.get(row.url))
        for row in db.scalars(
            select(SourceCheck)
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
            or now - latest.observed > timedelta(hours=48)
            or (changed and source.retrieved <= changed)
        ):
            raise ValueError("Source needs reassessment")
