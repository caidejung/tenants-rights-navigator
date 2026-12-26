"""Read the issue taxonomy for database intake and the bundled search index."""

import json
import re
from pathlib import Path

CATALOG = Path(__file__).resolve().parents[1] / "docs/rental-issues.md"


def parse(text: str) -> tuple[dict[str, str], dict[str, tuple[str, list[str]]]]:
    groups: dict[str, str] = {}
    entries: dict[str, tuple[str, list[str]]] = {}
    parent = ""
    for line in text.splitlines():
        fields = [field.strip() for field in line.strip("|").split("|")]
        if re.match(r"^\| G\d", line):
            code, label, _ = fields
            if code in groups:
                raise ValueError("Repeated group")
            groups[code] = label
        elif line.startswith("## G"):
            _, parent, title = line.split(" ", 2)
            if groups.get(parent) != title:
                raise ValueError("Unknown group")
        elif re.match(r"^\| I\d", line):
            if not parent or len(fields) != 10 or not all(fields) or fields[0] in entries:
                raise ValueError("Invalid issue row")
            entries[fields[0]] = (parent, fields)
    if not entries:
        raise ValueError("Empty catalog")
    for code, (_, row) in entries.items():
        for target in row[6].split(", "):
            if target not in entries or target == code:
                raise ValueError("Invalid related issue")
    return groups, entries


def bundled_topics(text: str) -> list[dict[str, str | list[str]]]:
    groups, entries = parse(text)
    return [
        dict(
            code=code,
            group=groups[group],
            title=row[2],
            description=row[3],
            example=row[4],
            terms=sorted(row[5].split(", ")),
            related=sorted(row[6].split(", ")),
        )
        for code, (group, row) in sorted(entries.items())
    ]


if __name__ == "__main__":
    print(json.dumps(bundled_topics(CATALOG.read_text(encoding="utf-8"))))
