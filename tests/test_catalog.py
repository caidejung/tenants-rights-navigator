import pytest
from sqlalchemy.exc import IntegrityError

from navigator.models import IssueGroup, IssueLink


def test_invalid_group(db):
    db.add(IssueGroup(code="invalid", title="Invalid"))
    with pytest.raises(IntegrityError):
        db.flush()


def test_missing_link_target(db):
    db.add(IssueLink(origin="I01", target="I02"))
    with pytest.raises(IntegrityError):
        db.flush()


def test_reload_and_reject_broken_reference(db):
    from navigator.catalog import CATALOG, load
    from navigator.models import Issue

    text = CATALOG.read_text()
    count = load(db, text)
    assert count == sum(line.startswith("| I") and line[3].isdigit() for line in text.splitlines())
    assert load(db, text) == count
    assert db.get(Issue, "I17").group_code == "G03"
    with pytest.raises(ValueError), db.begin_nested():
        load(db, text.replace("I10, I44", "I10, I999"))
    assert db.get(IssueLink, ("I01", "I44"))


def test_bundle_matches_loaded_api_catalog(db, client):
    from navigator.catalog import CATALOG, load
    from navigator.catalog_source import bundled_topics

    text = CATALOG.read_text()
    load(db, text)
    rows = client.get("/api/issues").json()
    for row in rows:
        row["terms"].sort()
    assert rows == bundled_topics(text)


def test_bundle_refuses_broken_catalog():
    from navigator.catalog_source import CATALOG, bundled_topics

    with pytest.raises(ValueError, match="Empty catalog"):
        bundled_topics("")
    with pytest.raises(ValueError, match="related issue"):
        bundled_topics(CATALOG.read_text().replace("I10, I44", "I10, I999"))
