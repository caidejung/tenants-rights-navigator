from datetime import UTC, datetime
from typing import Annotated, Literal
from urllib.parse import urldefrag

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, HttpUrl
from sqlalchemy import func, select, text
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from starlette.middleware.base import RequestResponseEndpoint

from .content import Citation, Guidance, Offering, Office
from .db import session
from .dependencies import check_status, observations
from .editorial import lock, territories
from .intake import Key
from .limits import ReportLimit
from .models import (
    Area,
    CountyPart,
    Issue,
    IssueGroup,
    IssueLink,
    IssueTerm,
    Locality,
    PostalHint,
    Release,
    Signal,
)
from .publication import visible
from .references import HUD, INDEX, Reference
from .register import Bulletin, latest

app = FastAPI(title="Tenant Rights Navigator", docs_url=None, redoc_url=None)
app.add_middleware(GZipMiddleware, minimum_size=4096)
app.middleware("http")(ReportLimit())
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


@app.get("/api/ready")
def ready(db: DB) -> dict[str, str]:
    edition = db.scalar(select(Release.edition).where(Release.active))
    if (
        not edition
        or not db.scalar(select(Issue.code).limit(1))
        or not db.scalar(
            select(Area.code).where(Area.edition == edition, func.length(Area.code) == 5).limit(1)
        )
    ):
        raise HTTPException(503, detail="Catalog or geography unavailable.")
    return {"status": "ready", "edition": edition}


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
        select(Area, Release)
        .join(Release)
        .where(Release.active, func.length(Area.code) <= 5)
        .order_by(Area.name, Area.code)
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

    key: str
    version: int
    edition: str
    expires_at: datetime
    instructions: str
    phone: str | None
    visit: str | None
    office: Office | None
    area_names: dict[str, str]
    county_limits: dict[str, list[str]]
    languages: list[str]
    access: list[str]
    cost: str
    exclusions: str
    sources: list[Citation]


@app.get("/api/resources")
def resources(db: DB) -> list[Resource]:
    labels: dict[str, str] = {}
    result = []
    for row, item, check in visible(db, "program"):
        if not isinstance(item, Offering) or not check.due:
            continue
        entry = item.entry
        scope = territories(item)
        missing = scope - labels.keys()
        if missing:
            for area in db.scalars(
                select(Area).where(Area.edition == entry.edition, Area.code.in_(missing))
            ):
                labels[area.code] = area.name + (f", {area.abbreviation}" if area.state else "")
        result.append(
            Resource(
                key=row.key,
                version=row.version,
                edition=entry.edition,
                title=entry.title,
                organization=entry.name,
                service=entry.service,
                description=entry.description,
                eligibility=entry.eligibility,
                website=entry.website,
                intake=entry.intake_url,
                source=entry.evidence_url,
                checked_at=check.at,
                expires_at=check.due,
                issues=sorted(entry.issues),
                areas=sorted(entry.areas - item.county_limits.keys()),
                area_names={code: labels[code] for code in sorted(scope)},
                **item.model_dump(exclude={"entry", "kind", "risk", "accepting_inquiries"}),
            )
        )
    return sorted(result, key=lambda r: (r.title.casefold(), r.key))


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


class Report(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    kind: Literal["program", "guidance"]
    key: Key
    version: int = Field(ge=1, le=2147483647)
    reason: Literal["contact", "scope", "outdated", "access"]


@app.post("/api/reports", status_code=204)
def report(db: DB, request: Request, body: Report) -> Response:
    if request.headers.get("X-Navigator-Report") != "1":
        raise HTTPException(403)
    lock(db, body.kind, body.key)
    if not any(row.version == body.version for row, _, _ in visible(db, body.kind, body.key)):
        raise HTTPException(409, detail="This version is unavailable.")
    db.execute(insert(Signal).values(**body.model_dump()).on_conflict_do_nothing())
    db.commit()
    return Response(status_code=204)


class SourcePage(BaseModel):
    reference: Reference
    observed: datetime | None
    outcome: str
    currency: str | None
    last_change: datetime | None
    credits: list[str] | None


@app.get("/api/sources")
def sources(db: DB) -> list[SourcePage]:
    now = datetime.now(UTC)
    checks = observations(db, now)
    result = []
    for ref in (*INDEX, *HUD):
        observation = checks.get(urldefrag(ref.url).url)
        check, change = observation or (None, None)
        status = check_status(check, now) if ref in INDEX else "manual"
        current = check if status in {"initial", "changed", "unchanged"} else None
        result.append(
            SourcePage(
                reference=ref,
                observed=check.observed if check else None,
                outcome=status,
                currency=current.currency if current else None,
                credits=current.credits if current else None,
                last_change=change,
            )
        )
    return result


class Municipality(BaseModel):
    code: str
    name: str
    counties: list[str]
    latitude: float
    longitude: float


class Municipalities(BaseModel):
    edition: str
    places: list[Municipality]


@app.get("/api/municipalities")
def municipalities(db: DB) -> Municipalities:
    edition = db.scalar(select(Release.edition).where(Release.active))
    if not edition:
        raise HTTPException(503)
    query = (
        select(Locality.code, Area.name, Locality.latitude, Locality.longitude, CountyPart.county)
        .select_from(Locality)
        .join(Area)
        .join(
            CountyPart,
            (CountyPart.place == Locality.code) & (CountyPart.edition == Locality.edition),
        )
        .where(Locality.edition == edition)
        .order_by(Area.name, Area.code, CountyPart.county)
    )
    places: dict[str, Municipality] = {}
    for code, name, lat, lon, county in db.execute(query):
        if code not in places:
            places[code] = Municipality(
                code=code, name=name, counties=[], latitude=lat, longitude=lon
            )
        places[code].counties.append(county)
    return Municipalities(edition=edition, places=list(places.values()))


@app.get("/api/publications")
def publications(db: DB) -> Bulletin:
    return latest(db, datetime.now(UTC))


class PostalAreas(BaseModel):
    edition: str
    hints: dict[str, list[str]]


@app.get("/api/postal")
def postal(db: DB) -> PostalAreas:
    edition = db.scalar(select(Release.edition).where(Release.active))
    if not edition:
        raise HTTPException(503)
    hints: dict[str, list[str]] = {}
    for zcta, code in db.execute(
        select(PostalHint.zcta, PostalHint.area)
        .where(PostalHint.edition == edition)
        .order_by(PostalHint.zcta, PostalHint.area)
    ):
        hints.setdefault(zcta, []).append(code)
    if not hints:
        raise HTTPException(503, detail="ZIP suggestions unavailable.")
    return PostalAreas(edition=edition, hints=hints)
