from fastapi.testclient import TestClient

from navigator.site import site


def test_serve(tmp_path):
    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text("TEST")
    (tmp_path / ".env").write_text("PRIVATE")
    with TestClient(site(tmp_path)) as public:
        assert public.get("/").text == "TEST"
        assert public.get("/.env").status_code == 404
        assert public.get("/api/health").json() == {"status": "ok"}
        assert "frame-ancestors 'none'" in public.get("/").headers["content-security-policy"]
