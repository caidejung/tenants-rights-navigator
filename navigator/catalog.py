"""Load the maintained issue catalog in a single transaction."""

import re
from pathlib import Path

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .db import engine
from .models import Issue, IssueGroup, IssueLink, IssueTerm

CATALOG = Path(__file__).resolve().parents[1] / "docs/rental-issues.md"


def load(db: Session, text: str) -> int:
    groups: dict[str, str] = {}
    entries: dict[str, tuple[str, list[str]]] = {}
    parent = ""
    for line in text.splitlines():
        fields = [field.strip() for field in line.strip("|").split("|")]
        if re.match(r"^\| G\d", line):
            code, label, _ = fields
            if code in groups:
                raise ValueError("Repeated group")
            groups[code] = label
        elif line.startswith("## G"):
            _, parent, title = line.split(" ", 2)
            if groups.get(parent) != title:
                raise ValueError("Unknown group")
        elif re.match(r"^\| I\d", line):
            if not parent or len(fields) != 10 or not all(fields) or fields[0] in entries:
                raise ValueError("Invalid issue row")
            entries[fields[0]] = (parent, fields)
    if not entries or set(db.scalars(select(Issue.code))) - entries.keys():
        raise ValueError("Missing topics require a retirement review")
    for code, label in groups.items():
        db.merge(IssueGroup(code=code, title=label))
    db.flush()
    for code, (group, row) in entries.items():
        _, slug, title, scope, query, *_ = row
        old = db.get(Issue, code)
        if old and old.slug != slug:
            raise ValueError("Changing a public slug needs a redirect")
        db.merge(
            Issue(
                code=code,
                group_code=group,
                slug=slug,
                title=title,
                description=scope,
                example=query,
            )
        )
    db.flush()
    db.execute(delete(IssueTerm))
    db.execute(delete(IssueLink))
    for code, (_, row) in entries.items():
        for term in row[5].split(", "):
            db.add(IssueTerm(issue=code, term=term))
        for target in row[6].split(", "):
            if target not in entries or target == code:
                raise ValueError("Invalid related issue")
            db.add(IssueLink(origin=code, target=target))
    db.flush()
    return len(entries)


if __name__ == "__main__":
    with Session(engine()) as db, db.begin():
        count = load(db, CATALOG.read_text())
    print(f"Loaded {count} issues")
