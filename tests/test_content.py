from datetime import UTC, datetime, timedelta

import pytest

from navigator.content import Citation

now = datetime.now(UTC)
source = dict(
    issuer="TEST",
    title="TEST",
    pinpoint="TEST",
    authority="education",
    retrieved=now,
    recheck=now + timedelta(days=1),
    url="https://example.invalid",
)


@pytest.mark.parametrize(
    "change",
    [
        dict(pinpoint=" "),
        dict(url="javascript:void(0)"),
        dict(retrieved=now.replace(tzinfo=None)),
        dict(authority="unknown"),
    ],
)
def test_source_rejects_invalid_evidence(change):
    with pytest.raises(ValueError):
        Citation.model_validate(source | change)


def test_source_window():
    citation = Citation.model_validate(source)
    assert citation.current(now)
    assert not citation.current(citation.recheck)
    assert not citation.current(now - timedelta(seconds=1))
