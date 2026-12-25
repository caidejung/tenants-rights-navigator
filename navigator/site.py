"""Serve only the production web bundle beside the API."""

from pathlib import Path

from fastapi import FastAPI, Request, Response
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import RequestResponseEndpoint

from .api import app as api


def site(root: Path) -> FastAPI:
    server = FastAPI(openapi_url=None)

    @server.middleware("http")
    async def privacy(request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        response.headers.update(
            {
                "Cache-Control": "no-store",
                "Content-Security-Policy": "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data:",
                "Referrer-Policy": "no-referrer",
                "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
                "X-Content-Type-Options": "nosniff",
            }
        )
        return response

    server.mount("/assets", StaticFiles(directory=root / "assets"))
    from fastapi.responses import FileResponse

    @server.get("/")
    def home() -> FileResponse:
        return FileResponse(root / "index.html")

    @server.get("/neighborhood.svg")
    def artwork() -> FileResponse:
        return FileResponse(root / "neighborhood.svg")

    server.mount("/", api)
    return server


def create() -> FastAPI:
    return site(Path(__file__).resolve().parents[1] / "web" / "dist")
