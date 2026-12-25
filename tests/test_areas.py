import pytest
from sqlalchemy.exc import IntegrityError

from navigator.models import Area, Release


def test_area_rejects_mismatched_parent(db):
    db.add(Release(edition="test", digest="", reference_digest="", source_url="", reference_url=""))
    db.flush()
    db.add(Area(edition="test", code="11001", state="34", name="Invalid", abbreviation="DC"))
    with pytest.raises(IntegrityError):
        db.flush()
