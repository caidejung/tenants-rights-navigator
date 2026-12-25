import pytest
from sqlalchemy.exc import IntegrityError

from navigator.models import Area, Release


def test_area_rejects_mismatched_parent(db):
    db.add(Release(edition="test", digest="", reference_digest="", source_url="", reference_url=""))
    db.flush()
    db.add(Area(edition="test", code="11001", state="34", name="Invalid", abbreviation="DC"))
    with pytest.raises(IntegrityError):
        db.flush()


def test_cache_rejects_changed_bytes(tmp_path):
    from navigator.locations import read

    path = tmp_path / "file"
    path.write_bytes(b"changed")
    with pytest.raises(ValueError):
        read(path, "", "wrong")


def test_snapshot_promotion_and_replay(db):
    from navigator.census import EDITION, Location
    from navigator.locations import install

    rows = [
        Location("11", "District of Columbia", "DC"),
        Location("11001", "District of Columbia", "DC", "11"),
    ]
    install(db, rows, False)
    assert not db.get(Release, EDITION).active
    install(db, rows, True)
    assert db.get(Release, EDITION).active
    with pytest.raises(ValueError):
        install(db, rows[:1], True)
