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
    from navigator.monitor import Snapshot, record

    url = INDEX[0].url
    assert record(db, url, Snapshot("first", None)) == "initial"
    assert record(db, url, None) == "unavailable"
    assert record(db, url, Snapshot("first", "new currency")) == "unchanged"
    assert record(db, url, Snapshot("next", None)) == "changed"


def test_no_arbitrary_fetch():
    import pytest

    from navigator.monitor import fingerprint, observe

    with pytest.raises(ValueError):
        observe("https://example.invalid/")
    with pytest.raises(ValueError):
        fingerprint(INDEX[0].url, b"Missing citation")


def test_source_feed(client, db):
    from navigator.monitor import Snapshot, record
    from navigator.references import HUD

    assert len({r.area for r in HUD}) == 51
    assert all(r.url.startswith("https://www.hud.gov/states/") for r in HUD)
    record(
        db,
        INDEX[0].url.split("#")[0],
        Snapshot("private fingerprint", "test cutoff", ["test-credit"]),
    )
    result = client.get("/api/sources")
    assert "private fingerprint" not in result.text
    assert result.json()[0]["currency"] == "test cutoff"
    assert result.json()[0]["credits"] == ["test-credit"]
    assert result.json()[-1]["outcome"] == "manual"
    assert client.get("/api/guidance").json() == []


def test_handbook_pages_share_a_monitor():
    from navigator.monitor import URLS

    assert len([url for url in URLS if url.endswith("/t_i_r.pdf")]) == 1
    assert any("I01" in ref.issues and ref.url.endswith("t_i_r.pdf#page=23") for ref in INDEX)


def test_pdf_download_bound(monkeypatch):
    from io import BytesIO

    import pytest

    from navigator import monitor

    class Publisher:
        size = 4024949

        def open(self, request, timeout):
            class Document(BytesIO):
                status = 200

            return Document(b"%PDF-".ljust(self.size))

    publisher = Publisher()
    monkeypatch.setattr(monitor, "build_opener", lambda *args: publisher)
    url = next(u for u in monitor.URLS if u.endswith("/t_i_r.pdf"))
    assert monitor.observe(url)[0]
    publisher.size = monitor.MAX_BYTES + 1
    with pytest.raises(ValueError):
        monitor.observe(url)


def test_source_alerts_persist_after_success(db, client):
    from datetime import UTC, datetime, timedelta

    from sqlalchemy import update

    from navigator.models import SourceCheck
    from navigator.monitor import URLS, Snapshot, record
    from navigator.source_report import alerts

    url = URLS[0]
    start = datetime.now(UTC)
    assert f"pending {url}" in alerts(db, start, start)
    for result in ["baseline", "revision", "revision"]:
        record(db, url, Snapshot(result, "publisher note"))
    now = datetime.now(UTC)
    assert any(s.startswith("changed") and url in s for s in alerts(db, now, start))
    assert f"stale {url}" in alerts(db, now + timedelta(days=3), start)
    db.execute(
        update(SourceCheck)
        .where(SourceCheck.url == url)
        .values(observed=SourceCheck.observed - timedelta(days=3))
    )
    page = next(
        row for row in client.get("/api/sources").json() if row["reference"]["url"].startswith(url)
    )
    assert page["outcome"] == "stale"
    assert page["currency"] is None


def test_federal_credits_change_independently(db):
    from navigator.monitor import Snapshot, record

    url = INDEX[0].url.split("#")[0]
    assert record(db, url, Snapshot("body", None, ["test-a"])) == "initial"
    assert record(db, url, Snapshot("body", None, ["test-a", "test-b"])) == "changed"


def test_future_change_keeps_the_prior_observation_visible(db):
    from datetime import UTC, datetime, timedelta

    from navigator.dependencies import observations
    from navigator.models import SourceCheck

    now = datetime.now(UTC)
    url = INDEX[0].url
    for delta, outcome in [(-1, "initial"), (1, "changed")]:
        db.add(
            SourceCheck(
                url=url, observed=now + timedelta(hours=delta), outcome=outcome, digest=outcome
            )
        )
    current, change = observations(db, now)[url]
    assert current.outcome == "initial"
    assert change is None


def test_future_evidence_cannot_mask_a_change(db):
    from datetime import UTC, datetime, timedelta

    from navigator.models import SourceCheck
    from navigator.monitor import Snapshot, record

    url = INDEX[0].url
    record(db, url, Snapshot("earlier", None))
    db.add(
        SourceCheck(
            url=url,
            observed=datetime.now(UTC) + timedelta(days=1),
            outcome="changed",
            digest="later",
        )
    )
    assert record(db, url, Snapshot("later", None)) == "changed"
