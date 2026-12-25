import pytest
from sqlalchemy.exc import IntegrityError

from navigator.models import IssueGroup, IssueLink


def test_invalid_group(db):
    db.add(IssueGroup(code="invalid", title="Invalid"))
    with pytest.raises(IntegrityError):
        db.flush()


def test_missing_link_target(db):
    db.add(IssueLink(origin="I01", target="I02"))
    with pytest.raises(IntegrityError):
        db.flush()
