"""Install a pinned development snapshot without publishing legal or service coverage."""

import argparse
from dataclasses import asdict
from hashlib import sha256
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import urlopen

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from .census import EDITION, GAZETTEER, REFERENCE, Location, parse
from .db import engine
from .models import Area, Release

MAX_DOWNLOAD_BYTES = 16_000_000
ARCHIVE_HASH = "3c337402b5c6e8d5aa26b4278ccf4edc8989f2683765b3ffbf22296cdb2df3a0"
REFERENCE_HASH = "abcc8720d669e793bbfdcd440eeec37a78db3b452adbe4ccd1eadf7c72b522b9"


def read(path: Path, url: str, digest: str) -> bytes:
    if path.is_file():
        data = path.read_bytes()
    else:
        with urlopen(url, timeout=45) as response:
            data = response.read(MAX_DOWNLOAD_BYTES + 1)
            if len(data) > MAX_DOWNLOAD_BYTES:
                raise ValueError(f"Download exceeds the size limit for {path.name}.")
    if sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected contents in {path.name}. Review the source release.")
    if not path.exists():
        with NamedTemporaryFile(dir=path.parent, delete=False) as pending:
            temporary = Path(pending.name)
            try:
                pending.write(data)
                pending.flush()
                temporary.replace(path)
            finally:
                temporary.unlink(missing_ok=True)
    return data


def install(db: Session, rows: list[Location], activate: bool) -> None:
    expected = {a.code: a for a in rows}
    if not expected or len(expected) != len(rows):
        raise ValueError("Invalid snapshot")
    release = db.get(Release, EDITION)
    if not release:
        db.add(
            Release(
                edition=EDITION,
                digest=ARCHIVE_HASH,
                reference_digest=REFERENCE_HASH,
                source_url=GAZETTEER,
                reference_url=REFERENCE,
            )
        )
        db.flush()
        for parents in (True, False):
            db.add_all(
                Area(edition=EDITION, **asdict(a)) for a in rows if (a.state is None) == parents
            )
            db.flush()
    elif (release.digest, release.reference_digest) != (ARCHIVE_HASH, REFERENCE_HASH):
        raise ValueError("Edition already exists with different sources")
    persisted = {
        a.code: Location(a.code, a.name, a.abbreviation, a.state)
        for a in db.scalars(
            select(Area).where(Area.edition == EDITION, func.length(Area.code) <= 5)
        )
    }
    if persisted != expected:
        raise ValueError("Snapshot differs from stored data")
    if activate:
        db.execute(update(Release).where(Release.active).values(active=False))
        db.execute(update(Release).where(Release.edition == EDITION).values(active=True))


def main() -> None:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, default=Path(".local") / EDITION)
    cli.add_argument(
        "--activate", action="store_true", help="Select this snapshot for local recognition"
    )
    args = cli.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    rows = parse(
        read(args.cache / "counties.zip", GAZETTEER, ARCHIVE_HASH),
        read(args.cache / "reference.csv", REFERENCE, REFERENCE_HASH),
    )
    with Session(engine()) as db, db.begin():
        install(db, rows, args.activate)
    states = sum(a.state is None for a in rows)
    print(
        f"{EDITION}: reconciled {states} state-level areas and {len(rows) - states} county-level areas"
    )


if __name__ == "__main__":
    main()
