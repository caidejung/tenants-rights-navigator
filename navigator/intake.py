"""Local operator commands for unverified submissions. No publication command."""

import argparse
from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
    StringConstraints,
    ValidationError,
    field_validator,
)
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .db import engine
from .models import Area, Issue, Organization, Program, ProgramIssue, Release, ServiceArea
from .staff import require

Key = Annotated[str, StringConstraints(pattern=r"^[a-z0-9-]{1,80}$")]


class Submission(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        str_min_length=1,
        str_max_length=2000,
        hide_input_in_errors=True,
    )
    key: Key
    operator: Key
    name: str
    website: HttpUrl
    title: str
    description: str
    service: str
    intake_url: HttpUrl
    evidence_url: HttpUrl
    eligibility: str | None = None
    edition: str
    areas: set[str] = Field(min_length=1)
    issues: set[str] = Field(min_length=1)

    @field_validator("website", "intake_url", "evidence_url")
    @classmethod
    def check_destination(cls, url: HttpUrl) -> HttpUrl:
        if url.scheme != "https" or url.username or url.password:
            raise ValueError("Supply a public HTTPS link without credentials")
        return url


def submit(db: Session, entry: Submission) -> None:
    require(db, "author", entry.areas)
    edition = db.scalar(select(Release.edition).where(Release.active))
    if entry.edition != edition or not entry.areas <= set(
        db.scalars(select(Area.code).where(Area.edition == edition))
    ):
        raise ValueError("Unknown coverage")
    if not entry.issues <= set(db.scalars(select(Issue.code))):
        raise ValueError("Unknown issue")
    operator = db.get(Organization, entry.operator)
    if not operator:
        db.add(Organization(key=entry.operator, name=entry.name, website=str(entry.website)))
        db.flush()
    elif (operator.name, operator.website) != (entry.name, str(entry.website)):
        raise ValueError("Operator mismatch")
    db.add(
        Program(
            **entry.model_dump(
                mode="json", exclude={"website", "name", "areas", "issues", "edition"}
            )
        )
    )
    db.flush()
    db.add_all(ProgramIssue(program=entry.key, issue=i) for i in entry.issues)
    db.add_all(ServiceArea(program=entry.key, edition=edition, code=c) for c in entry.areas)
    db.flush()


def withdraw(db: Session, key: str) -> None:
    from .editorial import decide, history, latest, lock

    require(db, "duty", {"*"})
    lock(db, "program", key)
    row = db.get(Program, key, with_for_update=True)
    if not row:
        raise ValueError("Unknown submission")
    current = latest(db, "program", key)
    if current and not {"withdraw", "dispute"}.intersection(history(db, current)):
        decide(db, "program", key, current.version, "withdraw", "Permanent intake withdrawal")
    if row.withdrawn_at is None:
        row.withdrawn_at = datetime.now(UTC)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_mutually_exclusive_group(required=True)
    actions.add_argument("--submit", type=Path)
    actions.add_argument("--withdraw")
    actions.add_argument("--list", action="store_true")
    args = parser.parse_args()
    try:
        with Session(engine()) as db, db.begin():
            if args.submit:
                submit(db, Submission.model_validate_json(args.submit.read_bytes()))
            elif args.withdraw:
                withdraw(db, args.withdraw)
            else:
                require(db, "reader", {"*"})
                for program in db.scalars(select(Program).order_by(Program.key)):
                    print(program.key, program.title, program.withdrawn_at or "on file")
    except (ValidationError, ValueError, IntegrityError, OSError) as exc:
        parser.error(
            f"Submission rejected ({type(exc).__name__}). Check the file, identifiers, and coverage."
        )
