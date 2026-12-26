from navigator.leads import extract


def test_extract_only_relevant_external_links():
    page = """
    <a href="https://example.invalid/help"><b>Tenant</b> rights</a>
    <a href="https://example.invalid/help">Legal aid</a>
    <a href="http://example.invalid">Rental assistance</a>
    <a href="https://example.invalid/?id=x">Housing court</a>
    <a href="https://www.hud.gov/">Tenant resources</a>
    <a href="https://example.invalid/other">Unrelated</a>"""
    assert extract(page) == {"https://example.invalid/help": "Tenant rights"}


def test_wrong_state_or_empty_extraction_blocks_packet():
    from datetime import date

    import pytest

    from navigator.leads import packet

    page = b'<h1>Alabama Homepage</h1><a href="https://example.invalid">Tenant rights</a>'
    with pytest.raises(ValueError):
        packet("02", page, date.today())
    with pytest.raises(ValueError):
        packet("01", b"<h1>Alabama Homepage</h1>", date.today())
    result = packet("01", page, date.today())
    assert result["status"] == "unverified"
    assert result["links"] == ["https://example.invalid"]


def test_research_packets_are_unpublished_and_scoped():
    import json

    from navigator.catalog import CATALOG
    from navigator.reconcile import HUD, ROOT, compare

    catalog = CATALOG.read_text()
    assert len(list(ROOT.glob("*.json"))) == len(HUD) == 51
    for ref in HUD:
        row = json.loads((ROOT / f"{ref.area}.json").read_text())
        assert row["source"] == ref.url and row["state"] == ref.area
        assert all("| " + issue + " |" in catalog for issue in row["issues"])
        assert row["links"] and row["status"] == "unverified"
    result = compare(
        "01", b'<h1>Alabama Homepage</h1><a href="https://example.invalid">Tenant help</a>'
    )
    assert result["status"] == "review" and result["missing"]
    assert result["other_candidates"] == ["https://example.invalid"]
