import re

from navigator.catalog import CATALOG
from navigator.references import INDEX


def test_research_index():
    ids = set(re.findall(r"^\| (I\d+) \|", CATALOG.read_text(), re.M))
    assert len({r.url for r in INDEX}) == len(INDEX)
    for ref in INDEX:
        assert set(ref.issues) <= ids
        assert ref.title and ref.citation and ref.issuer
        assert ref.url.startswith("https://")


def test_change_history(db):
    from navigator.monitor import record

    url = INDEX[0].url
    assert record(db, url, ("first", None)) == "initial"
    assert record(db, url, None) == "unavailable"
    assert record(db, url, ("first", "new currency")) == "unchanged"
    assert record(db, url, ("next", None)) == "changed"


def test_no_arbitrary_fetch():
    import pytest

    from navigator.monitor import fingerprint, observe

    with pytest.raises(ValueError):
        observe("https://example.invalid/")
    with pytest.raises(ValueError):
        fingerprint(INDEX[0].url, b"Missing citation")
