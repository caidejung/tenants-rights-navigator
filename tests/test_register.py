import json
from datetime import UTC, datetime, timedelta

import pytest

from navigator.models import RegisterSnapshot
from navigator.register import latest, parse


def payload(now):
    day = now.date()
    return dict(
        title="TEST",
        type="Proposed Rule",
        document_number="0000-0000",
        publication_date=str(day),
        pdf_url=f"https://www.govinfo.gov/content/pkg/FR-{day}/pdf/0000-0000.pdf",
        agencies=[{"id": 228}],
    )


def test_only_valid_metadata(client, db):
    now = datetime.now(UTC)
    assert client.get("/api/publications").json()["documents"] is None
    docs = parse(json.dumps({"results": [payload(now)]}).encode(), now.date())
    db.add(RegisterSnapshot(observed=now, documents=docs))
    doc = client.get("/api/publications").json()["documents"][0]
    assert doc["type"] == "Proposed Rule" and "agencies" not in doc
    assert latest(db, now + timedelta(days=3)).documents is None
    db.add(RegisterSnapshot(observed=now + timedelta(seconds=1), documents=None))
    assert latest(db, now + timedelta(seconds=2)).documents is None


@pytest.mark.parametrize(
    "changes", [dict(pdf_url="https://example.invalid"), dict(agencies=[]), dict(type="Unknown")]
)
def test_reject_untrusted_feed(changes):
    now = datetime.now(UTC)
    with pytest.raises(ValueError):
        parse(json.dumps({"results": [payload(now) | changes]}).encode(), now.date())


def test_report_compares_successful_snapshots_once(db):
    from navigator.source_report import alerts

    now = datetime.now(UTC)
    docs = parse(json.dumps({"results": [payload(now)]}).encode(), now.date())
    for offset, values in enumerate(
        [docs, None, [docs[0] | {"title": "revision"}], [docs[0] | {"title": "revision"}]]
    ):
        db.add(RegisterSnapshot(observed=now + timedelta(seconds=offset), documents=values))
    messages = alerts(db, now + timedelta(seconds=4), now + timedelta(seconds=1))
    assert len([m for m in messages if m.startswith("revised HUD")]) == 1


def test_future_register_snapshots_do_not_replace_current_feed_or_trigger_alerts(db):
    from navigator.source_report import alerts

    now = datetime.now(UTC)
    documents = parse(json.dumps({"results": [payload(now)]}).encode(), now.date())
    db.add(RegisterSnapshot(observed=now, documents=documents))
    db.add(
        RegisterSnapshot(
            observed=now + timedelta(days=1), documents=[documents[0] | {"title": "future"}]
        )
    )
    current = latest(db, now)
    assert current.documents and current.documents[0].title == "TEST"
    assert not any(message.startswith("revised HUD") for message in alerts(db, now, now))


def test_report_exit_status_distinguishes_database_failure(monkeypatch, capsys):
    from sqlalchemy.exc import SQLAlchemyError

    from navigator import source_report

    def unavailable():
        raise SQLAlchemyError("private connection detail")

    monkeypatch.setattr(source_report, "engine", unavailable)
    assert source_report.main([]) == 2
    output = capsys.readouterr()
    assert output.out == ""
    assert "connectivity" in output.err
    assert "private connection detail" not in output.err


@pytest.mark.parametrize("findings", [[], ["pending test source"]])
def test_report_json_records_window_and_preserves_exit_status(monkeypatch, capsys, findings):
    import json

    from navigator import source_report

    monkeypatch.setattr(source_report, "engine", lambda: None)
    monkeypatch.setattr(source_report, "alerts", lambda db, now, since: findings)
    assert source_report.main(["--json", "--days", "2"]) == int(bool(findings))
    payload = json.loads(capsys.readouterr().out)
    assert payload["findings"] == findings
    assert datetime.fromisoformat(payload["as_of"]) - datetime.fromisoformat(
        payload["since"]
    ) == timedelta(days=2)


def test_report_flags_disjoint_publication_windows(db):
    from navigator.source_report import alerts

    now = datetime.now(UTC)
    original = payload(now)
    later = original | {
        "document_number": "0000-0001",
        "pdf_url": original["pdf_url"].replace("0000-0000.pdf", "0000-0001.pdf"),
    }
    for offset, row in enumerate([original, later, later]):
        docs = parse(json.dumps({"results": [row]}).encode(), now.date())
        db.add(RegisterSnapshot(observed=now + timedelta(seconds=offset), documents=docs))
    report = alerts(db, now + timedelta(seconds=3), now + timedelta(seconds=1))
    assert sum("continuity" in line for line in report) == 1
    assert sum("new HUD" in line for line in report) == 1
