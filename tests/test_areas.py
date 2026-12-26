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


def test_failed_cache_promotion_can_be_retried(tmp_path, monkeypatch):
    from hashlib import sha256
    from pathlib import Path

    from navigator.locations import read

    source = tmp_path / "release"
    source.write_bytes(b"snapshot")
    path = tmp_path / "cache"
    digest = sha256(source.read_bytes()).hexdigest()

    def interrupted(*args):
        raise OSError("Interrupted")

    with monkeypatch.context() as patch:
        patch.setattr(Path, "replace", interrupted)
        with pytest.raises(OSError, match="Interrupted"):
            read(path, source.as_uri(), digest)
    assert list(tmp_path.iterdir()) == [source]
    assert read(path, source.as_uri(), digest) == path.read_bytes() == b"snapshot"


def test_download_rejects_trailing_bytes_beyond_limit(tmp_path, monkeypatch):
    from hashlib import sha256

    from navigator import locations

    monkeypatch.setattr(locations, "MAX_DOWNLOAD_BYTES", 4)
    source = tmp_path / "source"
    source.write_bytes(b"12345")
    cache = tmp_path / "cache"
    with pytest.raises(ValueError, match="size limit"):
        locations.read(cache, source.as_uri(), sha256(b"1234").hexdigest())
    assert not cache.exists()


def test_coverage_diff_never_promotes_recognition_to_verified_help(db):
    from navigator.census import Location
    from navigator.coverage_report import report
    from navigator.locations import install

    db.add(Release(edition="old", digest="", reference_digest="", source_url="", reference_url=""))
    db.flush()
    db.add(Area(edition="old", code="11", name="Previous", abbreviation="DC"))
    db.flush()
    install(
        db,
        [
            Location("11", "District of Columbia", "DC"),
            Location("11001", "District of Columbia", "DC", "11"),
        ],
        True,
    )
    result = report(db, "old")
    assert result["approved_guidance"] == result["published_services"] == 0
    assert result["changes"] == {
        "previous": "old",
        "added": ["11001"],
        "removed": [],
        "changed": ["11"],
    }
    with pytest.raises(ValueError):
        report(db, "missing")
