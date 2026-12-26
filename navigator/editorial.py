"""Versioned editorial operations inside a caller-owned transaction."""

from datetime import datetime

from pydantic import TypeAdapter
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .content import Content, Guidance, Offering, validate_window
from .dependencies import observations, validate_sources
from .intake import Key
from .models import Area, CountyPart, Decision, Edition, Issue, Program, Release
from .staff import require

decode: TypeAdapter[Content] = TypeAdapter(Content)  # type: ignore[arg-type]


def territories(item: Content) -> set[str]:
    if isinstance(item, Guidance):
        return {item.area}
    return item.entry.areas | {
        county for counties in item.county_limits.values() for county in counties
    }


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
        if item.county_limits:
            known = set(
                db.execute(
                    select(CountyPart.place, CountyPart.county).where(
                        CountyPart.edition == edition,
                        CountyPart.place.in_(item.county_limits.keys()),
                    )
                ).tuples()
            )
            if any(
                (city, county) not in known
                for city, counties in item.county_limits.items()
                for county in counties
            ):
                raise ValueError("Unrecognized county portion")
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


def history(db: Session, row: Edition) -> dict[str, Decision]:
    return {
        d.action: d
        for d in db.scalars(
            select(Decision).where(
                Decision.kind == row.kind, Decision.key == row.key, Decision.version == row.version
            )
        )
    }


def decide(
    db: Session,
    kind: str,
    key: str,
    version: int,
    action: str,
    note: str,
    due: datetime | None = None,
) -> Decision:
    lock(db, kind, key)
    row = latest(db, kind, key)
    if not row or row.version != version:
        raise ValueError("Version changed")
    item = decode.validate_python(row.payload)
    roles = {
        "verify": "legal" if kind == "guidance" else "provider",
        "approve": "editor",
        "publish": "publisher",
        "withdraw": "duty",
        "dispute": "duty",
    }
    if action not in roles:
        raise ValueError("Unknown decision")
    actor = require(db, roles[action], territories(item))
    events = history(db, row)
    if action in events or {"withdraw", "dispute"}.intersection(events):
        raise ValueError("Decision already recorded or version closed")
    if (action == "verify") != (due is not None):
        raise ValueError("Verification needs a due date")
    now: datetime = db.execute(select(func.clock_timestamp())).scalar_one()
    if roles[action] != "duty":
        if row.author == actor:
            raise PermissionError("Independent decision required")
        check_scope(db, key, item)
        validate_sources(item, observations(db, now), now)
        if due:
            if due.tzinfo is None:
                raise ValueError("Missing time zone")
            validate_window(item, now, due)
        else:
            check = events.get("verify")
            if not check or not check.due or now >= check.due:
                raise ValueError("Current verification required")
            validate_window(item, check.at, check.due)
            if action == "publish" and "approve" not in events:
                raise ValueError("Approval required")
    event = Decision(
        kind=kind,
        key=key,
        version=version,
        actor=actor,
        action=action,
        reason=reason(note),
        due=due,
        at=now,
    )
    db.add(event)
    db.flush()
    return event
