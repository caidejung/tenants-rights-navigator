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
