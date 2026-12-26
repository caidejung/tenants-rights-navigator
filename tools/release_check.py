"""Run a disposable loopback preview against a prepared local database."""

import argparse
import json
import math
import os
import socket
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen


def browser_checks(port: int) -> None:
    with TemporaryDirectory(prefix="tenant-browser-") as profile:
        env = dict(os.environ, TRN_PREVIEW_PORT=str(port))
        if sys.platform == "darwin":
            # Firefox needs a profile root even when Playwright supplies a disposable profile.
            env.setdefault(
                "PLAYWRIGHT_BROWSERS_PATH", str(Path.home() / "Library/Caches/ms-playwright")
            )
            env.update(HOME=profile, CFFIXED_USER_HOME=profile)
            # Pre-create Downloads before macOS can assign a deletion-protected home folder.
            (Path(profile) / "Downloads").mkdir(mode=0o700)
            (Path(profile) / "Library/Application Support/Firefox/Profiles").mkdir(parents=True)
        subprocess.run(
            [
                "npm",
                "run",
                "e2e",
                "--prefix",
                "web",
                "--",
                "--browser=all",
                "journeys.spec.ts",
                "privacy.spec.ts",
                "sources.spec.ts",
            ],
            env=env,
            check=True,
        )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browsers", action="store_true")
    args = parser.parse_args()
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        listener.listen()
        port = listener.getsockname()[1]
        fd = listener.fileno()
        server = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "navigator.site:create",
                "--factory",
                "--fd",
                str(fd),
                "--no-access-log",
            ],
            pass_fds=(fd,),
        )

        def fetch(path: str) -> tuple[bytes, float]:
            start = time.perf_counter()
            with urlopen(f"http://127.0.0.1:{port}" + path, timeout=12) as result:
                body = result.read()
                if (
                    result.headers.get("Cache-Control") != "no-store"
                    or result.headers.get("Referrer-Policy") != "no-referrer"
                ):
                    raise RuntimeError("Missing privacy headers")
                return body, (time.perf_counter() - start) * 1000

        try:
            if b"/assets/" not in fetch("/")[0]:
                raise RuntimeError("Build missing")
            ready = json.loads(fetch("/api/ready")[0])
            print("Active edition", ready["edition"])
            with ThreadPoolExecutor(max_workers=4) as pool:
                for path in [
                    "/api/issues",
                    "/api/locations",
                    "/api/resources",
                    "/api/guidance",
                    "/api/sources",
                    "/api/postal",
                    "/api/municipalities",
                ]:
                    readings = []
                    for raw, elapsed in pool.map(fetch, [path] * 20):
                        data = json.loads(raw)
                        if isinstance(data, dict) and data["edition"] != ready["edition"]:
                            raise RuntimeError("Mixed editions")
                        readings.append(elapsed)
                    p95 = sorted(readings)[math.ceil(len(readings) * 0.95) - 1]
                    print(path, len(readings), "requests, p95", round(p95, 1), "ms")
            if args.browsers:
                browser_checks(port)
        finally:
            server.terminate()
            server.wait(timeout=15)


if __name__ == "__main__":
    main()
