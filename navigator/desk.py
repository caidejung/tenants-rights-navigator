"""Private review commands for trusted local operators."""

import argparse
import json
from datetime import datetime
from pathlib import Path

from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .db import engine
from .editorial import decide, decode, draft, history, territories
from .models import Edition
from .staff import require


def run(db: Session, args: argparse.Namespace) -> None:
    if args.action == "draft":
        item = decode.validate_json(args.file.read_bytes())
        if item.kind != args.kind:
            raise ValueError("Wrong content type")
        row = draft(db, args.key, args.version, item, args.reason)
        print("Draft version", row.version)
    elif args.action == "show":
        record = db.get(Edition, (args.kind, args.key, args.version))
        if not record:
            raise ValueError("Unknown version")
        require(db, "reader", territories(decode.validate_python(record.payload)))
        print(
            json.dumps(
                dict(
                    content=record.payload,
                    author=record.author,
                    submitted=record.submitted,
                    rationale=record.rationale,
                    events=[
                        dict(action=e.action, actor=e.actor, reason=e.reason, at=e.at, due=e.due)
                        for e in sorted(history(db, record).values(), key=lambda e: e.at)
                    ],
                ),
                default=str,
                indent=2,
            )
        )
    else:
        event = decide(
            db,
            args.kind,
            args.key,
            args.version,
            args.action,
            args.reason,
            getattr(args, "due", None),
        )
        print(event.action, event.version, event.at)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    for action in ("draft", "show", "verify", "approve", "publish", "dispute", "withdraw"):
        command = commands.add_parser(action)
        command.add_argument("kind", choices=["program", "guidance"])
        command.add_argument("key")
        command.add_argument("version", type=int, help="Current version, or 0 for a new draft")
        if action == "draft":
            command.add_argument("file", type=Path)
        if action == "verify":
            command.add_argument("--due", required=True, type=datetime.fromisoformat)
        if action != "show":
            command.add_argument("--reason", required=True)
    args = parser.parse_args()
    try:
        with Session(engine()) as db, db.begin():
            run(db, args)
    except (ValueError, OSError, SQLAlchemyError) as exc:
        parser.error(
            f"Request failed ({type(exc).__name__}). Check permissions, version, evidence, and dates."
        )


if __name__ == "__main__":
    main()
