import pytest
from pydantic import HttpUrl

from navigator.intake import Submission, withdraw


def test_no_unknown_approval_fields():
    assert Submission.model_config["extra"] == "forbid"
    assert "approved" not in Submission.model_fields


@pytest.mark.parametrize("url", ["http://example.org", "https://user:pass@example.org"])
def test_reject_unsafe_links(url):
    with pytest.raises(ValueError):
        Submission.check_destination(HttpUrl(url))


def test_unknown_withdrawal(db):
    with pytest.raises(ValueError):
        withdraw(db, "missing")
