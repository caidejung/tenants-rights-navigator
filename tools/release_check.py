"""Run a disposable loopback preview against a prepared local database."""

import json
import math
import socket
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen


def main() -> None:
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
        finally:
            server.terminate()
            server.wait(timeout=15)


if __name__ == "__main__":
    main()
