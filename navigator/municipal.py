"""Import Census place references with county parts from the same release."""

import csv
import io
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

from sqlalchemy import func, insert, select
from sqlalchemy.orm import Session

from .census import EDITION
from .db import engine
from .locations import read
from .models import Area, CountyPart, Locality

CACHE = Path(".local") / EDITION
PLACES = "https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip"
PARTS = "https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv"


def load(db: Session) -> tuple[int, int]:
    archive = read(
        CACHE / "places.zip",
        PLACES,
        "cf262fc92b2326f7a8c62a89d156a60eb17d64d6d35f7a62310c43bb08972c06",
    )
    raw = read(
        CACHE / "sub.csv", PARTS, "af9cd4835c93552a2161fc88bf4d7aa31e81b4f16f7457980b95295cf91e49e9"
    )
    members: dict[str, set[str]] = defaultdict(set)
    expected = set()
    for row in csv.DictReader(io.StringIO(raw.decode("cp1252"))):
        code = row["STATE"] + row["PLACE"]
        if row["SUMLEV"] == "162":
            expected.add(code)
        elif row["SUMLEV"] == "157" and row["PLACE"] != "99990":
            members[code].add(row["STATE"] + row["COUNTY"])
    areas = []
    points = []
    with ZipFile(io.BytesIO(archive)) as z:
        text = z.read(f"{EDITION}_Gaz_place_national.txt").decode("utf-8-sig").splitlines()
    text[0] = text[0].strip()
    for row in csv.DictReader(text, delimiter="\t"):
        code = row["GEOID"]
        if code not in expected:
            continue
        areas.append(
            dict(
                edition=EDITION,
                code=code,
                state=code[:2],
                abbreviation=row["USPS"],
                name=row["NAME"],
            )
        )
        points.append(
            dict(
                edition=EDITION,
                code=code,
                latitude=float(row["INTPTLAT"]),
                longitude=float(row["INTPTLONG"]),
            )
        )
    if (
        expected != members.keys()
        or {x["code"] for x in areas} != expected
        or len(areas) != len(expected)
    ):
        raise ValueError("Inconsistent place identities")
    parts = [
        dict(edition=EDITION, place=code, county=county)
        for code, counties in members.items()
        for county in counties
    ]
    for model, values in ((Area, areas), (Locality, points), (CountyPart, parts)):
        query = select(model).where(model.edition == EDITION)
        if model is Area:
            query = query.where(func.length(Area.code) == 7)
        existing = list(db.scalars(query))
        if not existing:
            db.execute(insert(model), values)
        else:
            keys = list(values[0])
            if {tuple(getattr(r, k) for k in keys) for r in existing} != {
                tuple(r[k] for k in keys) for r in values
            }:
                raise ValueError("Stored place release differs from official files")
    return len(areas), len(parts)


if __name__ == "__main__":
    with Session(engine()) as db, db.begin():
        count, parts = load(db)
        print(f"{count} places with {parts} county links")
