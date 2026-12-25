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
