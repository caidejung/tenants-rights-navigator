from datetime import UTC, datetime, timedelta

import pytest
from test_content import guide

from navigator.catalog import CATALOG, load
from navigator.census import Location
from navigator.content import Guidance
from navigator.editorial import decide, draft
from navigator.locations import install
from navigator.models import Permission
from navigator.publication import visible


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


def publish(db, desk, kind="guidance"):
    for role, action in [
        ("legal" if kind == "guidance" else "provider", "verify"),
        ("editor", "approve"),
        ("publisher", "publish"),
    ]:
        desk(role)
        due = datetime.now(UTC) + timedelta(hours=1) if action == "verify" else None
        decide(db, kind, "test", 1, action, "test", due)


def test_gates(db, desk):
    draft(db, "test", 0, Guidance.model_validate(guide), "test")
    desk("publisher")
    with pytest.raises(ValueError, match="verification"):
        decide(db, "guidance", "test", 1, "publish", "test")
    publish(db, desk)
    desk("reader")
    with pytest.raises(PermissionError):
        decide(db, "guidance", "test", 1, "withdraw", "test")
    desk("duty")
    decide(db, "guidance", "test", 1, "dispute", "test")
    with pytest.raises(ValueError, match="closed"):
        decide(db, "guidance", "test", 1, "withdraw", "test")


def test_author_recusal(db, desk):
    draft(db, "test", 0, Guidance.model_validate(guide), "test")
    db.add(
        Permission(
            login="author", role="legal", scope="US", expires=datetime.now(UTC) + timedelta(days=1)
        )
    )
    with pytest.raises(PermissionError, match="Independent"):
        decide(db, "guidance", "test", 1, "verify", "test", datetime.now(UTC) + timedelta(hours=1))


@pytest.mark.parametrize("event", ["withdraw", "dispute", "correct"])
def test_retracted_versions(db, desk, event):
    item = Guidance.model_validate(guide)
    draft(db, "test", 0, item, "test")
    assert list(visible(db, "guidance")) == []
    publish(db, desk)
    assert len(list(visible(db, "guidance"))) == 1
    if event == "correct":
        desk("author")
        draft(db, "test", 1, item, "replace")
    else:
        desk("duty")
        decide(db, "guidance", "test", 1, event, "test")
    assert list(visible(db, "guidance")) == []


def test_explanation(client, db, desk):
    draft(db, "test", 0, Guidance.model_validate(guide), "private reason")
    assert client.get("/api/guidance").json() == []
    publish(db, desk)
    response = client.get("/api/guidance")
    (row,) = response.json()
    assert row["sources"][0]["pinpoint"] == "TEST"
    assert row["area"] == "US" and row["version"] == 1
    assert "author" not in row and "private reason" not in response.text
    assert client.post("/api/guidance", json={}).status_code == 405


def test_directory(client, db, desk):
    from test_content import offering

    from navigator.content import Offering
    from navigator.intake import submit, withdraw

    item = Offering.model_validate(offering)
    submit(db, item.entry)
    draft(db, "test", 0, item, "private draft")
    publish(db, desk, "program")
    response = client.get("/api/resources")
    (row,) = response.json()
    assert row["areas"] == ["11"] and row["issues"] == ["I17"]
    assert row["eligibility"] is None and row["phone"] is None
    assert "private draft" not in response.text
    desk("duty")
    withdraw(db, "test")
    assert client.get("/api/resources").json() == []


def test_desk(db, desk, tmp_path, capsys):
    from argparse import Namespace

    from navigator.desk import run

    file = tmp_path / "draft.json"
    file.write_text(Guidance.model_validate(guide).model_dump_json())
    args = Namespace(
        action="draft", kind="guidance", key="test", version=0, reason="private note", file=file
    )
    run(db, args)
    args.action = "show"
    args.version = 1
    with pytest.raises(PermissionError):
        run(db, args)
    desk("reader")
    run(db, args)
    assert "private note" in capsys.readouterr().out


def test_queue(db, desk):
    from navigator.queue import register

    draft(db, "test", 0, Guidance.model_validate(guide), "test")
    now = datetime.now(UTC)
    with pytest.raises(PermissionError):
        register(db, now)
    desk("reader")
    assert register(db, now)[0][-1] == "verify"
    publish(db, desk)
    desk("reader")
    assert register(db, now)[0][-1] == "published"
    assert register(db, now + timedelta(days=1))[0][-1] == "overdue"


def test_anonymous_report(client, db, desk):
    from sqlalchemy import select

    from navigator.models import Signal

    draft(db, "test", 0, Guidance.model_validate(guide), "test")
    payload = dict(kind="guidance", key="test", version=1, reason="scope")

    def send(**extra):
        return client.post(
            "/api/reports", json=payload | extra, headers={"X-Navigator-Report": "1"}
        )

    assert send().status_code == 409
    publish(db, desk)
    assert client.post("/api/reports", json=payload).status_code == 403
    assert send(note="private").status_code == 422
    assert send(reason="personal").status_code == 422
    assert send().status_code == send().status_code == 204
    (signal,) = db.scalars(select(Signal))
    assert signal.reason == "scope" and signal.version == 1
    from navigator.reports import resolve

    with pytest.raises(PermissionError):
        resolve(db, signal.id, "test")
    desk("duty")
    resolve(db, signal.id, "test")
    with pytest.raises(ValueError):
        resolve(db, signal.id, "again")
    assert send().status_code == 204
    assert len(list(db.scalars(select(Signal)))) == 2


def test_cutoff(client, db, desk, monkeypatch):
    draft(db, "test", 0, Guidance.model_validate(guide), "test")
    publish(db, desk)
    _, _, check = next(visible(db, "guidance"))
    monkeypatch.setattr(
        "navigator.publication.publication_time", lambda db: check.due - timedelta(microseconds=1)
    )
    assert len(client.get("/api/guidance").json()) == 1
    monkeypatch.setattr("navigator.publication.publication_time", lambda db: check.due)
    assert client.get("/api/guidance").json() == []


def test_lock_is_per_record_and_released_on_rollback():
    from uuid import uuid4

    from sqlalchemy import func, select
    from sqlalchemy.orm import Session

    from navigator.db import engine
    from navigator.editorial import lock

    key = uuid4().hex
    with Session(engine()) as first, Session(engine()) as second:
        lock(first, "guidance", key)

        def available(kind):
            return second.scalar(
                select(func.pg_try_advisory_xact_lock(func.hashtext(kind + "/" + key)))
            )

        assert not available("guidance")
        assert available("program")
        first.rollback()
        assert available("guidance")


def test_changed_dependency_does_not_restore_on_repeat_poll(db, client, desk):
    from test_content import source

    from navigator.monitor import Snapshot, record
    from navigator.references import INDEX

    url = INDEX[0].url.split("#")[0]
    record(db, url, Snapshot("old", None))
    draft(
        db,
        "test",
        0,
        Guidance.model_validate(guide | dict(sources=[source | dict(url=INDEX[0].url)])),
        "test",
    )
    publish(db, desk)
    assert client.get("/api/guidance").json()
    record(db, url, Snapshot("new", None))
    record(db, url, Snapshot("new", None))
    assert not client.get("/api/guidance").json()


def test_audit_requires_global_reader_and_omits_private_content(db, desk):
    from navigator.audit import report

    draft(db, "test", 0, Guidance.model_validate(guide), "private note")
    draft(
        db,
        "test",
        1,
        Guidance.model_validate(guide | {"statement": "private draft"}),
        "private note",
    )
    with pytest.raises(PermissionError):
        report(db, datetime.now(UTC))
    desk("reader")
    result = report(db, datetime.now(UTC))
    assert result["revisions"][0]["changed_fields"] == ["statement"]
    assert "private" not in str(result)
    assert result["counts"] == {"verify": 1}


def test_revision_comparison(db, desk, capsys):
    import argparse
    import json

    from navigator.desk import run

    draft(db, "test", 0, Guidance.model_validate(guide), "original")
    revised = guide | dict(area="11", sources=[guide["sources"][0] | {"pinpoint": "updated"}])
    draft(db, "test", 1, Guidance.model_validate(revised), "correction")
    args = argparse.Namespace(action="compare", kind="guidance", key="test", version=2, baseline=1)
    desk("legal")
    db.add(
        Permission(
            login="legal", role="reader", scope="US", expires=datetime.now(UTC) + timedelta(days=1)
        )
    )
    with pytest.raises(PermissionError):
        run(db, args)
    assert not capsys.readouterr().out
    desk("reader")
    run(db, args)
    report = json.loads(capsys.readouterr().out)
    assert report["changes"] == [
        {"path": "/area", "before": "US", "after": "11"},
        {"path": "/sources/0/pinpoint", "before": "TEST", "after": "updated"},
    ]
    assert report["rationale"] == "correction"
    args.baseline = 2
    with pytest.raises(ValueError):
        run(db, args)


def test_revision_distinguishes_missing_and_null():
    from navigator.desk import changes

    assert changes({"old": None, "sources": [1]}, {"new": None, "sources": []}) == [
        {"path": "/new", "after": None},
        {"path": "/old", "before": None},
        {"path": "/sources/0", "before": 1},
    ]


def test_pilot_coverage_is_explicit_and_current(db, desk):
    from navigator.coverage_report import report

    draft(db, "test", 0, Guidance.model_validate(guide), "test")
    publish(db, desk)

    def pilot():
        return report(db, areas=["US", "11", "US"], issues=["I17", "I17"])["pilot"]

    result = pilot()
    assert result["planned_pairs"] == 2
    assert result["with_guidance"] == 1
    assert result["with_services"] == 0
    assert result["by_area"]["US"]["I17"]["explanations"] == 1
    assert result["by_area"]["11"]["I17"]["explanations"] == 0
    desk("duty")
    decide(db, "guidance", "test", 1, "withdraw", "test")
    assert pilot()["with_guidance"] == 0
    for areas, issues in [(["34"], None), (["US"], ["I999"]), (None, ["I17"])]:
        with pytest.raises(ValueError):
            report(db, areas=areas, issues=issues)


def test_restricted_service_rechecks_intersection(client, db, desk):
    from test_content import entry, offering

    from navigator.content import Offering
    from navigator.coverage_report import report
    from navigator.editorial import territories
    from navigator.intake import submit
    from navigator.models import Area, CountyPart, Locality

    for code in ["1100001", "11001", "11002"]:
        db.add(Area(edition="2024", code=code, name=code, state="11", abbreviation="DC"))
    db.flush()
    db.add(Locality(edition="2024", code="1100001", latitude=0, longitude=0))
    db.flush()
    part = CountyPart(edition="2024", place="1100001", county="11001")
    db.add(part)
    data = offering | dict(entry=entry | dict(areas=["1100001"]))
    item = Offering.model_validate(data | dict(county_limits={"1100001": ["11001"]}))
    assert territories(item) == {"1100001", "11001"}
    submit(db, item.entry)
    with pytest.raises(ValueError, match="county portion"):
        draft(
            db,
            "test",
            0,
            Offering.model_validate(data | dict(county_limits={"1100001": ["11002"]})),
            "test",
        )
    draft(db, "test", 0, item, "test")
    publish(db, desk, "program")
    (row,) = client.get("/api/resources").json()
    assert row["areas"] == []
    assert row["county_limits"] == {"1100001": ["11001"]}
    assert set(row["area_names"]) == territories(item)
    stats = report(db, areas=["1100001", "11001"], issues=["I17"])
    assert stats["pilot"]["with_services"] == 0
    assert stats["services_by_place_and_county"] == {"1100001/11001": 1}
    db.delete(part)
    db.flush()
    assert client.get("/api/resources").json() == []


def test_alerts_identify_each_affected_citation_without_private_links(db, desk):
    from test_content import source

    from navigator.audit import report
    from navigator.monitor import Snapshot, record
    from navigator.references import INDEX

    url = INDEX[0].url.split("#")[0]
    item = Guidance.model_validate(guide | dict(sources=[source, source | dict(url=INDEX[0].url)]))
    draft(db, "test", 0, item, "private")
    desk("reader")

    def alerts():
        return report(db, datetime.now(UTC))["evidence_alerts"]

    assert alerts() == [
        dict(
            kind="guidance",
            key="test",
            version=1,
            citation=2,
            risk="ordinary",
            reason="missing_baseline",
        )
    ]
    record(db, url, Snapshot("first", None))
    assert alerts() == []
    record(db, url, Snapshot("next", None))
    record(db, url, None)
    assert {row["reason"] for row in alerts()} == {"changed_since_retrieval", "unavailable"}
    record(db, url, Snapshot("next", None))
    assert [row["reason"] for row in alerts()] == ["changed_since_retrieval"]
    assert "https" not in str(alerts())
    desk("author")
    draft(db, "test", 1, Guidance.model_validate(guide), "replacement")
    desk("reader")
    assert alerts() == []
    future = report(db, datetime.now(UTC) + timedelta(days=2))
    assert future["counts"] == {"blocked": 1}
    assert future["evidence_alerts"][0]["reason"] == "outside_review_window"
    desk("duty")
    decide(db, "guidance", "test", 2, "withdraw", "closed")
    desk("reader")
    assert report(db, datetime.now(UTC) + timedelta(days=2))["evidence_alerts"] == []
