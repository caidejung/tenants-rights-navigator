from datetime import UTC, datetime, timedelta

import pytest

from navigator.content import Citation, Guidance, Offering, validate_window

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


entry = dict(
    key="test",
    operator="test",
    name="TEST",
    title="TEST",
    service="TEST",
    description="TEST",
    edition="2024",
    areas=["11"],
    issues=["I17"],
    website=source["url"],
    intake_url=source["url"],
    evidence_url=source["url"],
)
offering = dict(
    kind="program",
    entry=entry,
    sources=[source | dict(authority="provider")],
    risk="ordinary",
    instructions="TEST",
    cost="TEST",
    exclusions="TEST",
    accepting_inquiries=True,
)


@pytest.mark.parametrize(
    "change",
    [
        dict(sources=[source]),
        dict(accepting_inquiries=False),
        dict(phone="call"),
        dict(languages=[" "]),
    ],
)
def test_incomplete_offering(change):
    with pytest.raises(ValueError):
        Offering.model_validate(offering | change)


def test_unknown_access():
    row = Offering.model_validate(offering)
    assert not row.languages and not row.access
    assert row.entry.eligibility is None


@pytest.mark.parametrize("risk,days", [("ordinary", 90), ("emergency", 1), ("changing", 7)])
def test_review_intervals(risk, days):
    row = Guidance.model_validate(
        guide | dict(risk=risk, sources=[source | dict(recheck=now + timedelta(days=100))])
    )
    cutoff = now + timedelta(days=days)
    validate_window(row, now, cutoff)
    with pytest.raises(ValueError):
        validate_window(row, now, cutoff + timedelta(seconds=1))


def test_dependency_expires_before_check():
    with pytest.raises(ValueError, match="Evidence"):
        validate_window(Offering.model_validate(offering), now, now + timedelta(days=2))
    with pytest.raises(ValueError, match="effective"):
        validate_window(
            Guidance.model_validate(guide | dict(sunset=now + timedelta(hours=1))),
            now,
            now + timedelta(hours=2),
        )


def test_only_public_visits_have_coordinates():
    point = dict(latitude=0, longitude=0)
    with pytest.raises(ValueError):
        Offering.model_validate(offering | dict(office=point))
    with pytest.raises(ValueError):
        Offering.model_validate(offering | dict(office=point | dict(latitude=91), visit="TEST"))
    assert (
        Offering.model_validate(offering | dict(office=point, visit="TEST")).office.longitude == 0
    )


@pytest.mark.parametrize(
    "areas,limits",
    [
        (["1100001"], {"1100001": []}),
        (["1100001"], {"1100001": ["11001", "11001"]}),
        (["1100001"], {"1100001": ["34001"]}),
        (["1100001"], {"1100002": ["11001"]}),
        (["1100001", "11"], {"1100001": ["11001"]}),
        (["1100001", "11001"], {"1100001": ["11001"]}),
    ],
)
def test_ambiguous_county_limits(areas, limits):
    with pytest.raises(ValueError):
        Offering.model_validate(
            offering | dict(entry=entry | dict(areas=areas), county_limits=limits)
        )
