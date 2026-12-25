import re

from navigator.catalog import CATALOG
from navigator.references import INDEX


def test_research_index():
    ids = set(re.findall(r"^\| (I\d+) \|", CATALOG.read_text(), re.M))
    assert len({r.url for r in INDEX}) == len(INDEX)
    for ref in INDEX:
        assert set(ref.issues) <= ids
        assert ref.title and ref.citation and ref.issuer
        assert ref.url.startswith("https://")
