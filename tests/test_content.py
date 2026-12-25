from datetime import UTC, datetime, timedelta

import pytest

from navigator.content import Citation, Guidance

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


guide = dict(
    kind="guidance",
    issue="I17",
    edition="2024",
    area="US",
    statement="TEST",
    claim="explanation",
    conditions="TEST",
    exceptions="TEST",
    next_step="TEST",
    effective=now,
    sunset=None,
    sources=[source],
    risk="ordinary",
)


@pytest.mark.parametrize(
    "change",
    [
        dict(claim="binding"),
        dict(claim="procedure"),
        dict(sources=[]),
        dict(area="340"),
        dict(sunset=now),
    ],
)
def test_unsupported_guidance(change):
    with pytest.raises(ValueError):
        Guidance.model_validate(guide | change)


def test_multiple_authorities():
    Guidance.model_validate(
        guide | dict(claim="binding", sources=[source, source | dict(authority="primary")])
    )
