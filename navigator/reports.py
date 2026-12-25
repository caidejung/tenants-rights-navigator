"""Inspect outstanding reports or resolve a report after checking the affected version."""

import argparse

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .db import engine
from .editorial import decode, reason, territories
from .models import Edition, Signal
from .staff import require


def resolve(db: Session, number: int, note: str) -> None:
    row = db.get(Signal, number, with_for_update=True)
    if not row or row.resolved:
        raise ValueError("No open report")
    edition = db.get(Edition, (row.kind, row.key, row.version))
    if not edition:
        raise ValueError("Missing record")
    row.editor = require(db, "duty", territories(decode.validate_python(edition.payload)))
    row.disposition = reason(note)
    row.resolved = db.execute(select(func.clock_timestamp())).scalar_one()
    db.flush()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--resolve", type=int)
    parser.add_argument("--reason")
    args = parser.parse_args()
    with Session(engine()) as db, db.begin():
        if args.resolve is not None and args.reason:
            resolve(db, args.resolve, args.reason)
        elif args.resolve is None and not args.reason:
            require(db, "reader", {"*"})
            for row in db.scalars(
                select(Signal).where(Signal.resolved.is_(None)).order_by(Signal.received)
            ):
                print(row.id, row.received, row.kind, row.key, row.version, row.reason)
        else:
            parser.error("Supply both the report ID and reason")
