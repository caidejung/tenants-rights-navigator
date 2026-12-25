"""Validation shared by private intake and public reads."""

import re
from datetime import datetime
from typing import Literal, Self

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
    field_validator,
    model_validator,
)

from .intake import Submission


class StrictText(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        str_min_length=1,
        str_max_length=2000,
        hide_input_in_errors=True,
    )


class Citation(StrictText):
    issuer: str
    title: str
    pinpoint: str
    url: HttpUrl
    authority: Literal["primary", "agency", "court", "education", "provider"]
    retrieved: AwareDatetime
    recheck: AwareDatetime

    @field_validator("url")
    @classmethod
    def official(cls, url: HttpUrl) -> HttpUrl:
        return Submission.check_destination(url)

    def current(self, now: datetime) -> bool:
        return self.retrieved <= now < self.recheck


class Guidance(StrictText):
    kind: Literal["guidance"]
    issue: str
    edition: str
    area: str
    statement: str
    claim: Literal["binding", "explanation", "procedure"]
    conditions: str
    exceptions: str
    next_step: str
    effective: AwareDatetime
    sunset: AwareDatetime | None
    sources: list[Citation] = Field(min_length=1, max_length=20)
    risk: Literal["ordinary", "changing", "emergency"]

    @model_validator(mode="after")
    def supported(self) -> Self:
        if self.sunset and self.effective >= self.sunset:
            raise ValueError("Invalid effective interval")
        if self.area != "US" and not re.fullmatch(r"[0-9]{2}([0-9]{3})?", self.area):
            raise ValueError("Unsupported area")
        authorities = {c.authority for c in self.sources}
        if "provider" in authorities or (self.claim == "binding" and "primary" not in authorities):
            raise ValueError("Unsupported legal authority")
        if self.claim == "procedure" and not authorities.intersection({"court", "primary"}):
            raise ValueError("Missing court authority")
        return self


class Offering(StrictText):
    kind: Literal["program"]
    entry: Submission
    sources: list[Citation] = Field(min_length=1, max_length=20)
    risk: Literal["ordinary", "changing", "emergency"]
    instructions: str
    cost: str
    exclusions: str
    accepting_inquiries: Literal[True]
    phone: str | None = Field(default=None, pattern=r"^\+1[0-9]{10}$")
    visit: str | None = None
    languages: list[str] = Field(default_factory=list, max_length=100)
    access: list[str] = Field(default_factory=list, max_length=30)

    @model_validator(mode="after")
    def provider(self) -> Self:
        if not any(
            s.url == self.entry.evidence_url and s.authority in {"provider", "agency", "court"}
            for s in self.sources
        ):
            raise ValueError("Missing direct evidence for the offering")
        return self
