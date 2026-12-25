from datetime import UTC, datetime, timedelta

import pytest

from navigator.models import Permission
from navigator.staff import login, require


def test_grants(db):
    actor = login(db)
    for role, scope, days in [("reader", "*", 1), ("editor", "*", -1), ("legal", "34", 2)]:
        db.add(
            Permission(
                login=actor,
                role=role,
                scope=scope,
                expires=datetime.now(UTC) + timedelta(days=days),
            )
        )
    assert require(db, "legal", {"34"}) == actor
    assert require(db, "reader", {"34", "11"}) == actor
    for role, areas in [
        ("legal", {"34", "11"}),
        ("editor", {"34"}),
        ("author", {"34"}),
        ("reader", set()),
    ]:
        with pytest.raises(PermissionError):
            require(db, role, areas)
