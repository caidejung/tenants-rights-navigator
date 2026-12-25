import pytest
from pydantic import HttpUrl

from navigator.intake import Submission, withdraw


def test_no_unknown_approval_fields():
    assert Submission.model_config["extra"] == "forbid"
    assert "approved" not in Submission.model_fields


@pytest.mark.parametrize("url", ["http://example.org", "https://user:pass@example.org"])
def test_reject_unsafe_links(url):
    with pytest.raises(ValueError):
        Submission.check_destination(HttpUrl(url))


def test_unknown_withdrawal(db):
    with pytest.raises(PermissionError):
        withdraw(db, "missing")


def test_unreviewed_input_is_never_a_result(client, db):
    from navigator.catalog import CATALOG, load
    from navigator.census import EDITION, Location
    from navigator.intake import submit
    from navigator.locations import install
    from navigator.models import Program

    load(db, CATALOG.read_text())
    install(db, [Location("11", "District of Columbia", "DC")], True)
    # Sentinel values live only in the rolled-back test schema.
    draft = Submission(
        key="test",
        operator="test",
        name="TEST ONLY",
        title="PRIVATE",
        description="TEST ONLY",
        service="TEST ONLY",
        website=HttpUrl("https://example.invalid"),
        intake_url=HttpUrl("https://example.invalid"),
        evidence_url=HttpUrl("https://example.invalid"),
        edition=EDITION,
        areas={"11"},
        issues={"I17"},
    )
    from datetime import UTC, datetime, timedelta

    from navigator.models import Permission
    from navigator.staff import login

    with pytest.raises(PermissionError):
        submit(db, draft)
    db.add(
        Permission(
            login=login(db),
            role="author",
            scope="11",
            expires=datetime.now(UTC) + timedelta(hours=1),
        )
    )
    submit(db, draft)
    assert db.get(Program, "test").withdrawn_at is None
    assert client.get("/api/resources").json() == []
    with pytest.raises(PermissionError):
        withdraw(db, "test")
    db.add(
        Permission(
            login=login(db), role="duty", scope="*", expires=datetime.now(UTC) + timedelta(hours=1)
        )
    )
    withdraw(db, "test")
    assert db.get(Program, "test").withdrawn_at is not None
    assert client.get("/api/resources").json() == []
