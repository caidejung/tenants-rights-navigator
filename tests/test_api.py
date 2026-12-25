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


def test_only_active_locations(client, db):
    from navigator.census import Location
    from navigator.locations import install

    rows = [
        Location("11", "District of Columbia", "DC"),
        Location("11001", "District of Columbia", "DC", "11"),
    ]
    install(db, rows, False)
    assert client.get("/api/locations").status_code == 503
    install(db, rows, True)
    locations = client.get("/api/locations").json()
    assert [a["code"] for a in locations["areas"]] == ["11", "11001"]
    assert "legal" not in locations


def test_directory_closed_to_public_writes(client):
    response = client.get("/api/resources")
    assert response.status_code == 200 and response.json() == []
    assert client.post("/api/resources", json={}).status_code == 405
