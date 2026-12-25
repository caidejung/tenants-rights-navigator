from datetime import UTC, datetime, timedelta

import pytest
from test_content import guide

from navigator.catalog import CATALOG, load
from navigator.census import Location
from navigator.content import Guidance
from navigator.editorial import draft
from navigator.locations import install
from navigator.models import Permission


@pytest.fixture
def desk(db, monkeypatch):
    load(db, CATALOG.read_text())
    install(db, [Location("11", "District of Columbia", "DC")], True)

    def switch(role):
        monkeypatch.setattr("navigator.staff.login", lambda db: role)
        scope = "US" if role == "legal" else "*"
        db.merge(
            Permission(
                login=role, role=role, scope=scope, expires=datetime.now(UTC) + timedelta(days=1)
            )
        )

    switch("author")
    return switch


def test_correction(db, desk):
    item = Guidance.model_validate(guide)
    first = draft(db, "test", 0, item, "test")
    with pytest.raises(ValueError, match="Version"):
        draft(db, "test", 0, item, "stale")
    second = draft(db, "test", 1, item, "revise")
    assert first.version == 1 and second.version == 2
    desk("reader")
    with pytest.raises(PermissionError):
        draft(db, "test", 2, item, "denied")


@pytest.mark.parametrize("change", [dict(issue="I999"), dict(area="34"), dict(edition="old")])
def test_unknown_scope(db, desk, change):
    with pytest.raises(ValueError):
        draft(db, "test", 0, Guidance.model_validate(guide | change), "test")
