from sqlalchemy.exc import OperationalError


def test_health(client):
    result = client.get("/api/health")
    assert result.json() == {"status": "ok"}
    assert result.headers["cache-control"] == "no-store"


def test_database_failure_is_private(client, db, monkeypatch):
    def fail(*args):
        raise OperationalError("secret", None, Exception("private detail"))

    monkeypatch.setattr(db, "execute", fail)
    result = client.get("/api/health")
    assert result.status_code == 503
    assert "secret" not in result.text


def test_public_topics(client, db):
    from navigator.catalog import CATALOG, load

    count = load(db, CATALOG.read_text())
    rows = client.get("/api/issues").json()
    assert len(rows) == count
    deposit = next(x for x in rows if x["code"] == "I17")
    assert "I18" in deposit["related"]
    assert "deposit refund" in deposit["terms"]
    assert client.delete("/api/issues").status_code == 405
