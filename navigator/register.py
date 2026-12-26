"""Recent HUD publications for research. Publication dates are independent of effective dates."""

from datetime import UTC, date, datetime, timedelta
from http.client import HTTPException
from typing import Any, Literal
from urllib.request import HTTPRedirectHandler, Request, build_opener

from pydantic import BaseModel, Field, model_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import engine
from .models import RegisterSnapshot

URL = "https://www.federalregister.gov/api/v1/documents.json?conditions%5Bagencies%5D%5B%5D=housing-and-urban-development-department&order=newest&per_page=50"


class Agency(BaseModel):
    id: int | None = None


class Document(BaseModel):
    document_number: str = Field(pattern=r"^[0-9]{4}-[0-9]{4,6}$")
    publication_date: date
    title: str = Field(min_length=1, max_length=1500)
    type: Literal["Rule", "Proposed Rule", "Notice"]
    pdf_url: str

    @model_validator(mode="after")
    def official(self) -> "Document":
        expected = f"https://www.govinfo.gov/content/pkg/FR-{self.publication_date}/pdf/{self.document_number}.pdf"
        if self.pdf_url != expected:
            raise ValueError("Unexpected publication URL")
        return self


class AgencyDocument(Document):
    agencies: list[Agency]


class Response(BaseModel):
    results: list[AgencyDocument] = Field(min_length=1, max_length=50)


def parse(data: bytes, today: date) -> list[dict[str, str]]:
    items = Response.model_validate_json(data).results
    if len({row.document_number for row in items}) != len(items):
        raise ValueError("Duplicate publication")
    if any(
        row.publication_date > today or not any(a.id == 228 for a in row.agencies) for row in items
    ):
        raise ValueError("Unexpected agency or publication date")
    return [row.model_dump(mode="json", exclude={"agencies"}) for row in items]


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args: Any, **kwargs: Any) -> None:
        return None


def refresh() -> None:
    docs = None
    try:
        with build_opener(NoRedirect()).open(
            Request(URL, headers={"User-Agent": "TenantRightsNavigator/1.0 (HUD publications)"}),
            timeout=12,
        ) as response:
            data = response.read(2_000_001)
            if response.status == 200 and len(data) <= 2_000_000:
                docs = parse(data, datetime.now(UTC).date())
    except (OSError, HTTPException, ValueError):
        pass
    with Session(engine()) as db, db.begin():
        db.add(RegisterSnapshot(observed=datetime.now(UTC), documents=docs))
    print("HUD publications", len(docs) if docs else "unavailable", flush=True)


class Bulletin(BaseModel):
    observed: datetime | None
    documents: list[Document] | None


def latest(db: Session, now: datetime) -> Bulletin:
    row = db.scalar(
        select(RegisterSnapshot)
        .where(RegisterSnapshot.observed <= now)
        .order_by(RegisterSnapshot.observed.desc())
        .limit(1)
    )
    if not row:
        return Bulletin(observed=None, documents=None)
    if now - row.observed > timedelta(hours=48) or not row.documents:
        return Bulletin(observed=row.observed, documents=None)
    return Bulletin(
        observed=row.observed, documents=[Document.model_validate(d) for d in row.documents]
    )
