"""Reconcile the Census county Gazetteer with the same vintage of population estimates."""

import csv
import io
import re
import zipfile
from dataclasses import dataclass

EDITION = "2024"
GAZETTEER = "https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_counties_national.zip"
REFERENCE = "https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/counties/totals/co-est2024-alldata.csv"


@dataclass(frozen=True)
class Location:
    code: str
    name: str
    abbreviation: str
    state: str | None = None


def reconcile(gazetteer: str, reference: str) -> list[Location]:
    names: dict[str, str] = {}
    counties: dict[str, str] = {}
    for row in csv.DictReader(io.StringIO(reference)):
        level, state, county = row["SUMLEV"], row["STATE"], row["COUNTY"]
        if level == "040" and county == "000":
            if state in names or not re.fullmatch("[0-9]{2}", state):
                raise ValueError("Invalid state reference")
            names[state] = row["STNAME"]
        elif level == "050" and state + county not in counties:
            counties[state + county] = row["CTYNAME"]
        else:
            raise ValueError("Unexpected or duplicate reference row")
    result: dict[str, Location] = {}
    abbreviations: dict[str, str] = {}
    for row in csv.DictReader(io.StringIO(gazetteer), delimiter="\t"):
        code, abbr, name = row["GEOID"], row["USPS"], row["NAME"] or ""
        # This release also includes Puerto Rico, outside the current R43 scope.
        if code.startswith("72") and abbr == "PR":
            continue
        state = code[:2]
        if (
            not re.fullmatch("[0-9]{5}", code)
            or code in result
            or state not in names
            or code not in counties
            or name != counties[code]
            or not name.strip()
        ):
            raise ValueError(f"Unmatched or duplicate county {code}")
        if abbreviations.setdefault(state, abbr) != abbr:
            raise ValueError("Inconsistent state abbreviation")
        result[code] = Location(code, name, abbr, state)
    if (
        not names
        or result.keys() != counties.keys()
        or names.keys() != abbreviations.keys()
        or len(set(abbreviations.values())) != len(names)
    ):
        raise ValueError("Geographic reconciliation failed")
    return [Location(code, name, abbreviations[code]) for code, name in names.items()] + list(
        result.values()
    )


def parse(archive: bytes, reference: bytes) -> list[Location]:
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        data = z.read(f"{EDITION}_Gaz_counties_national.txt")
    return reconcile(data.decode("utf-8-sig"), reference.decode("cp1252"))
