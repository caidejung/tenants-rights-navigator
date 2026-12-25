import pytest
from pydantic import ValidationError

from navigator.db import Settings


def test_password(monkeypatch):
    monkeypatch.setenv("POSTGRES_PASSWORD", "")
    with pytest.raises(ValidationError):
        Settings()
    monkeypatch.setenv("POSTGRES_PASSWORD", "special@secret")
    config = Settings()
    assert "special" not in repr(config)
    assert "special" not in str(config.url())
