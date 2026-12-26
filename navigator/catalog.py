"""Load the maintained issue catalog in a single transaction."""

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .catalog_source import CATALOG, parse
from .db import engine
from .models import Issue, IssueGroup, IssueLink, IssueTerm


def load(db: Session, text: str) -> int:
    groups, entries = parse(text)
    if set(db.scalars(select(Issue.code))) - entries.keys():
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
            db.add(IssueLink(origin=code, target=target))
    db.flush()
    return len(entries)


if __name__ == "__main__":
    with Session(engine()) as db, db.begin():
        count = load(db, CATALOG.read_text())
    print(f"Loaded {count} issues")
