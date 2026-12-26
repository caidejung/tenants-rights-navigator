"""Compare loaded areas and count current public records without tenant inputs."""

import argparse
import json
from collections import Counter

from sqlalchemy import select
from sqlalchemy.orm import Session

from .api import guidance, resources
from .db import engine
from .models import Area, CountyPart, Release


def snapshot(db: Session, edition: str) -> dict[str, tuple[str, tuple[str, ...]]]:
    areas: dict[str, tuple[str, tuple[str, ...]]] = {
        r.code: (r.name, (r.state,) if r.state else ())
        for r in db.scalars(select(Area).where(Area.edition == edition))
    }
    if not areas:
        raise ValueError("Geographic edition unavailable")
    parents: dict[str, list[str]] = {}
    for part in db.scalars(select(CountyPart).where(CountyPart.edition == edition)):
        parents.setdefault(part.place, []).append(part.county)
    for code, counties in parents.items():
        areas[code] = (areas[code][0], tuple(sorted(counties)))
    return areas


def report(db: Session, previous: str | None = None) -> dict[str, object]:
    edition = db.scalar(select(Release.edition).where(Release.active))
    if not edition:
        raise ValueError("Activate a geographic edition before reporting coverage")
    active = snapshot(db, edition)
    levels = {2: "state_or_district", 5: "county_or_equivalent", 7: "place"}
    legal = guidance(db)
    programs = resources(db)
    result: dict[str, object] = dict(
        edition=edition,
        recognized=Counter(levels[len(code)] for code in active),
        approved_guidance=len(legal),
        guidance_by_area=Counter(record.area for record in legal),
        published_services=len(programs),
        service_matches_by_area=Counter(code for service in programs for code in service.areas),
    )
    if previous:
        old = snapshot(db, previous)
        result["changes"] = dict(
            previous=previous,
            added=sorted(active.keys() - old.keys()),
            removed=sorted(old.keys() - active.keys()),
            changed=sorted(
                code for code in active.keys() & old.keys() if active[code] != old[code]
            ),
        )
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--previous")
    args = parser.parse_args()
    with Session(engine()) as db:
        print(json.dumps(report(db, args.previous), indent=2, sort_keys=True))
