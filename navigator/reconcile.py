"""Compare the HUD index with unverified research leads. Never visit candidate links."""

import argparse
import json
import time
from datetime import UTC, datetime
from http.client import HTTPException
from pathlib import Path
from urllib.request import Request, build_opener

from .leads import extract, packet
from .references import HUD
from .register import NoRedirect

ROOT = Path(__file__).resolve().parents[1] / "research" / "hud"


def compare(code: str, raw: bytes) -> dict[str, object]:
    stored = json.loads((ROOT / f"{code}.json").read_text())
    observed = packet(code, raw, datetime.now(UTC).date())
    if (
        stored["state"] != code
        or stored["source"] != observed["source"]
        or stored["status"] != "unverified"
    ):
        raise ValueError("Unrecognized packet")
    candidates = set(extract(raw.decode("utf-8")))
    selected = set(stored["links"])
    missing = sorted(selected - candidates)
    same = observed["sha256"] == stored["sha256"]
    return dict(
        state=code,
        source=stored["source"],
        status="unchanged" if same and not missing else "review",
        missing=missing,
        other_candidates=sorted(candidates - selected) if not same else [],
    )


def scan(folder: Path | None) -> int:
    failed = False
    for ref in HUD:
        result: dict[str, object]
        try:
            if folder:
                raw = (folder / f"{ref.area}.html").read_bytes()
            else:
                time.sleep(0.6)
                with build_opener(NoRedirect()).open(
                    Request(ref.url, headers={"User-Agent": "TenantRightsNavigator/1.0"}),
                    timeout=12,
                ) as response:
                    raw = response.read(4_000_001)
                    if response.status != 200 or len(raw) > 4_000_000:
                        raise ValueError("Unexpected response")
            result = compare(ref.area, raw)
        except (OSError, ValueError, HTTPException, KeyError):
            result = dict(state=ref.area, source=ref.url, status="unavailable")
        failed |= result["status"] != "unchanged"
        print(json.dumps(dict(**result, checked=datetime.now(UTC).isoformat())), flush=True)
    return int(failed)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path)
    raise SystemExit(scan(parser.parse_args().archive))
