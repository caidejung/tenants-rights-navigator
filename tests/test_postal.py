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
