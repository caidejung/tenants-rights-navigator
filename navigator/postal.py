"""Reconcile land intersections in the 2020 Census ZCTA relationship files."""

import csv
import io
import re
from pathlib import Path

from sqlalchemy import insert, select
from sqlalchemy.orm import Session

from .census import EDITION
from .db import engine
from .locations import read
from .models import Area, PostalHint

BASE = "https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520"
FILES = {
    "county": "3ed41278d637dc249e0323306f68be8a6c234e3090f4de88ef328dee71aeaaaf",
    "place": "698a5dad71ed419411677d0ffd8ecd9331067f59c472cdd239b92c12f698285d",
}


def suggestions(layer: str, raw: bytes, areas: dict[str, str]) -> set[tuple[str, str]]:
    hints = set()
    for row in csv.DictReader(io.StringIO(raw.decode("utf-8-sig")), delimiter="|"):
        zcta = row["GEOID_ZCTA5_20"]
        code = row[f"GEOID_{layer.upper()}_20"]
        if not zcta or not code or int(row["AREALAND_PART"]) <= 0:
            continue
        if not re.fullmatch("[0-9]{5}", zcta):
            raise ValueError("Unexpected postal identifier")
        if code[:2] not in areas:
            continue
        # A retired county or changed name can still suggest a state.
        if areas.get(code) == row[f"NAMELSAD_{layer.upper()}_20"]:
            hints.add((zcta, code))
        elif layer == "county":
            hints.add((zcta, code[:2]))
    return hints


def load(db: Session) -> int:
    areas = dict(
        db.execute(select(Area.code, Area.name).where(Area.edition == EDITION)).tuples().all()
    )
    if not any(len(code) == 7 for code in areas):
        raise ValueError("Load county and place data first")
    hints = set()
    for layer, digest in FILES.items():
        raw = read(
            Path(".local") / EDITION / f"zip-{layer}.txt",
            f"{BASE}/tab20_zcta520_{layer}20_natl.txt",
            digest,
        )
        rows = suggestions(layer, raw, areas)
        if not rows:
            raise ValueError("Missing postal relationships")
        hints.update(rows)
    existing = set(
        db.execute(
            select(PostalHint.zcta, PostalHint.area).where(PostalHint.edition == EDITION)
        ).tuples()
    )
    if existing and existing != hints:
        raise ValueError("Stored postal hints differ from the pinned sources")
    if not existing:
        db.execute(
            insert(PostalHint), [dict(edition=EDITION, zcta=z, area=a) for z, a in sorted(hints)]
        )
    return len({z for z, _ in hints})


if __name__ == "__main__":
    with Session(engine()) as db, db.begin():
        print(f"{load(db)} ZIP areas with suggestions")
