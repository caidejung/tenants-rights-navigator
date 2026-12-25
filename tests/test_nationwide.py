"""Exercise the complete R43 snapshot when the pinned files are cached."""

import csv
from hashlib import sha256
from pathlib import Path

import pytest

from navigator.census import EDITION, parse
from navigator.locations import ARCHIVE_HASH, REFERENCE_HASH, install

CACHE = Path(".local") / EDITION


def test_reference_to_api(db, client):
    if not (CACHE / "reference.csv").exists():
        pytest.skip("Run python -m navigator.locations to cache the Census inputs")
    archive = (CACHE / "counties.zip").read_bytes()
    reference = (CACHE / "reference.csv").read_bytes()
    assert sha256(archive).hexdigest() == ARCHIVE_HASH
    assert sha256(reference).hexdigest() == REFERENCE_HASH
    install(db, parse(archive, reference), True)

    body = client.get("/api/locations").json()
    assert body["edition"] == EDITION
    rows = body["areas"]
    areas = {row["code"]: row for row in rows}
    assert len(areas) == len(rows)
    with (CACHE / "reference.csv").open(encoding="cp1252") as f:
        official = list(csv.DictReader(f))
    states = {r["STATE"]: r["STNAME"] for r in official if r["SUMLEV"] == "040"}
    counties = {r["STATE"] + r["COUNTY"]: r["CTYNAME"] for r in official if r["SUMLEV"] == "050"}
    assert len(states) == 51
    assert {k: v["name"] for k, v in areas.items() if v["state"] is None} == states
    assert {k: v["name"] for k, v in areas.items() if v["state"]} == counties
    for code in counties:
        assert areas[code]["state"] == code[:2]
        assert areas[code]["abbreviation"] == areas[code[:2]]["abbreviation"]
    assert areas["35013"]["name"] == "Doña Ana County"
    assert areas["11001"]["state"] == "11"
    assert areas["09110"]["name"].endswith("Planning Region")
    assert client.get("/api/resources").json() == []


def test_city_parts(db, client):
    from navigator.municipal import load

    if not (CACHE / "sub.csv").exists():
        pytest.skip("Load Census place files")
    install(
        db,
        parse((CACHE / "counties.zip").read_bytes(), (CACHE / "reference.csv").read_bytes()),
        True,
    )
    assert load(db) == (19479, 20727)
    rows = {r["code"]: r for r in client.get("/api/municipalities").json()["places"]}
    assert len(rows) == 19479
    assert rows["3451000"]["counties"] == ["34013"]
    assert len(rows["3651000"]["counties"]) == 5
    assert len(client.get("/api/locations").json()["areas"]) == 3195
