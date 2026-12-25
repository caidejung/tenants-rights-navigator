from navigator.postal import suggestions


def test_boundaries_and_changed_identifiers():
    raw = b"""GEOID_ZCTA5_20|GEOID_COUNTY_20|NAMELSAD_COUNTY_20|AREALAND_PART
00001|01001|A|1
00001|01002|B|2
00001|01003|C|0
00002|01004|Former|1
00003|02001|Outside|1
"""
    areas = {"01": "State", "01001": "A", "01002": "B", "01003": "C", "01004": "New"}
    assert suggestions("county", raw, areas) == {
        ("00001", "01001"),
        ("00001", "01002"),
        ("00002", "01"),
    }


def test_only_active_hints(db, client):
    from navigator.census import EDITION, Location
    from navigator.locations import install
    from navigator.models import PostalHint

    assert client.get("/api/postal").status_code == 503
    install(
        db,
        [Location("34", "New Jersey", "NJ"), Location("34013", "Essex County", "NJ", "34")],
        True,
    )
    assert client.get("/api/postal").status_code == 503
    db.add(PostalHint(edition=EDITION, zcta="07102", area="34013"))
    response = client.get("/api/postal")
    assert response.json() == {"edition": EDITION, "hints": {"07102": ["34013"]}}
    assert response.headers["cache-control"] == "no-store"
