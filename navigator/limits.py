"""Bound anonymous report traffic per worker without retaining client identifiers."""

from collections import deque
from threading import Lock
from time import monotonic

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import RequestResponseEndpoint


class ReportLimit:
    def __init__(self, limit: int = 120) -> None:
        self.limit = limit
        self.times: deque[float] = deque()
        self.lock = Lock()

    def allow(self) -> bool:
        with self.lock:
            now = monotonic()
            while self.times and self.times[0] <= now - 60:
                self.times.popleft()
            if len(self.times) >= self.limit:
                return False
            self.times.append(now)
            return True

    async def __call__(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        if request.method == "POST" and request.url.path.rstrip("/") == "/api/reports":
            if not self.allow():
                return JSONResponse(
                    {"detail": "Try again later."}, 429, headers={"Retry-After": "60"}
                )
            if (
                request.headers.get("content-type", "").split(";")[0].strip().lower()
                != "application/json"
            ):
                return Response(status_code=415)
            length = request.headers.get("content-length", "")
            if not length.isascii() or not length.isdecimal():
                return Response(status_code=411)
            if len(length) > 4 or int(length) > 4096:
                return Response(status_code=413)
        return await call_next(request)
