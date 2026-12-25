from typing import Annotated

from fastapi import Depends, FastAPI, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import select, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from starlette.middleware.base import RequestResponseEndpoint

from .db import session
from .models import Issue, IssueGroup, IssueLink, IssueTerm

app = FastAPI(title="Tenant Rights Navigator", docs_url=None, redoc_url=None)
DB = Annotated[Session, Depends(session)]


@app.middleware("http")
async def headers(request: Request, call_next: "RequestResponseEndpoint") -> Response:
    result = await call_next(request)
    result.headers.update(
        {
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        }
    )
    return result


@app.exception_handler(RequestValidationError)
async def invalid(request: Request, error: RequestValidationError) -> JSONResponse:
    return JSONResponse({"detail": "Check your selections and try again."}, status_code=422)


@app.exception_handler(SQLAlchemyError)
async def unavailable(request: Request, error: SQLAlchemyError) -> JSONResponse:
    return JSONResponse({"detail": "Information is temporarily unavailable."}, status_code=503)


@app.get("/api/health")
def health(db: DB) -> dict[str, str]:
    db.execute(text("SELECT 1"))
    return {"status": "ok"}


class Topic(BaseModel):
    code: str
    group: str
    title: str
    description: str
    example: str
    terms: list[str]
    related: list[str]


@app.get("/api/issues")
def issues(db: DB) -> list[Topic]:
    query = select(Issue, IssueGroup.title).join(IssueGroup).order_by(Issue.code)
    topics = {
        issue.code: Topic(
            code=issue.code,
            group=label,
            title=issue.title,
            description=issue.description,
            example=issue.example,
            terms=[],
            related=[],
        )
        for issue, label in db.execute(query)
    }
    for term in db.scalars(select(IssueTerm).order_by(IssueTerm.term)):
        topics[term.issue].terms.append(term.term)
    for link in db.scalars(select(IssueLink).order_by(IssueLink.target)):
        topics[link.origin].related.append(link.target)
    return list(topics.values())
