"""Versioned editorial operations inside a caller-owned transaction."""

from pydantic import TypeAdapter
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .content import Content, Guidance, Offering
from .intake import Key
from .models import Area, Edition, Issue, Program, Release
from .staff import require

decode: TypeAdapter[Content] = TypeAdapter(Content)  # type: ignore[arg-type]


def territories(item: Content) -> set[str]:
    return {item.area} if isinstance(item, Guidance) else item.entry.areas


def check_scope(db: Session, key: str, item: Content) -> None:
    if isinstance(item, Offering):
        entry = item.entry
        program = db.get(Program, key)
        if (
            not program
            or program.withdrawn_at
            or entry.key != key
            or entry.operator != program.operator
        ):
            raise ValueError("Inactive or mismatched submission")
        edition, issues = entry.edition, entry.issues
    else:
        edition, issues = item.edition, {item.issue}
    codes = territories(item) - {"US"}
    if edition != db.scalar(select(Release.edition).where(Release.active)) or codes != set(
        db.scalars(select(Area.code).where(Area.edition == edition, Area.code.in_(codes)))
    ):
        raise ValueError("Inactive geography")
    if issues != set(db.scalars(select(Issue.code).where(Issue.code.in_(issues)))):
        raise ValueError("Unknown issue")


def latest(db: Session, kind: str, key: str) -> Edition | None:
    return db.scalar(
        select(Edition)
        .where(Edition.kind == kind, Edition.key == key)
        .order_by(Edition.version.desc())
        .limit(1)
    )


def lock(db: Session, kind: str, key: str) -> None:
    db.execute(select(func.pg_advisory_xact_lock(func.hashtext(kind + "/" + key))))


def reason(value: str) -> str:
    if not 1 <= len(value.strip()) <= 1000:
        raise ValueError("Supply a concise reason")
    return value.strip()


def draft(db: Session, key: str, expected: int, item: Content, note: str) -> Edition:
    TypeAdapter(Key).validate_python(key)
    lock(db, item.kind, key)
    prior = latest(db, item.kind, key)
    if expected != (prior.version if prior else 0):
        raise ValueError("Version changed")
    scope = territories(item)
    if prior:
        scope = scope.union(territories(decode.validate_python(prior.payload)))
    actor = require(db, "author", scope)
    check_scope(db, key, item)
    row = Edition(
        kind=item.kind,
        key=key,
        version=expected + 1,
        payload=item.model_dump(mode="json"),
        author=actor,
        rationale=reason(note),
    )
    db.add(row)
    db.flush()
    return row
