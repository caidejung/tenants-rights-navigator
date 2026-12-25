from datetime import datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, HttpUrl, ValidationError
from sqlalchemy import and_, func, select, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from starlette.middleware.base import RequestResponseEndpoint

from .content import Guidance
from .db import session
from .models import (
    Area,
    Issue,
    IssueGroup,
    IssueLink,
    IssueTerm,
    Organization,
    Program,
    ProgramIssue,
    Release,
    Review,
    ServiceArea,
)
from .publication import visible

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


class Place(BaseModel):
    code: str
    name: str
    abbreviation: str
    state: str | None


class Locations(BaseModel):
    edition: str
    source: str
    areas: list[Place]


@app.get("/api/locations")
def locations(db: DB) -> Locations:
    # Send public choices together so selecting a location needs no tracking URL.
    statement = (
        select(Area, Release).join(Release).where(Release.active).order_by(Area.name, Area.code)
    )
    rows = db.execute(statement).all()
    if not rows:
        raise HTTPException(status_code=503, detail="Location choices are unavailable.")
    release = rows[0][1]
    return Locations(
        edition=release.edition,
        source=release.source_url,
        areas=[Place.model_validate(a, from_attributes=True) for a, _ in rows],
    )


class Resource(BaseModel):
    title: str
    organization: str
    service: str
    description: str
    eligibility: str | None
    website: HttpUrl
    intake: HttpUrl
    source: HttpUrl
    checked_at: datetime
    issues: list[str]
    areas: list[str]


@app.get("/api/resources")
def resources(db: DB) -> list[Resource]:
    latest = (
        select(Review.program, func.max(Review.checked_at).label("at"))
        .group_by(Review.program)
        .subquery()
    )
    query = (
        select(
            Program,
            Organization,
            Review,
            func.array_agg(ProgramIssue.issue.distinct()),
            func.array_agg(ServiceArea.code.distinct()),
        )
        .join(Organization, Organization.key == Program.operator)
        .join(latest, latest.c.program == Program.key)
        .join(Review, and_(Review.program == Program.key, Review.checked_at == latest.c.at))
        .join(ProgramIssue, ProgramIssue.program == Program.key)
        .join(ServiceArea, ServiceArea.program == Program.key)
        .join(Release, Release.edition == ServiceArea.edition)
        .where(
            Release.active,
            Program.withdrawn_at.is_(None),
            Review.disposition == "approved",
            Review.checked_at <= func.now(),
            Review.expires_at > func.now(),
        )
        .group_by(Program.key, Organization.key, Review.program, Review.checked_at)
        .order_by(Program.title, Program.key)
    )
    result = []
    for program, operator, review, topics, areas in db.execute(query):
        try:
            links = [
                HttpUrl(value)
                for value in (operator.website, program.intake_url, program.evidence_url)
            ]
        except ValidationError:
            continue
        if any(url.scheme != "https" or url.username or url.password for url in links):
            continue
        result.append(
            Resource(
                title=program.title,
                organization=operator.name,
                service=program.service,
                description=program.description,
                eligibility=program.eligibility,
                website=links[0],
                intake=links[1],
                source=links[2],
                checked_at=review.checked_at,
                issues=sorted(topics),
                areas=sorted(areas),
            )
        )
    return result


class Explanation(Guidance):
    key: str
    version: int
    checked_at: datetime
    expires_at: datetime


@app.get("/api/guidance")
def guidance(db: DB) -> list[Explanation]:
    return [
        Explanation(
            **item.model_dump(),
            key=row.key,
            version=row.version,
            checked_at=check.at,
            expires_at=check.due,
        )
        for row, item, check in visible(db, "guidance")
        if isinstance(item, Guidance) and check.due
    ]
