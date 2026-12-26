"""Validation shared by private intake and public reads."""

import re
from datetime import datetime, timedelta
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
        if self.area != "US" and not re.fullmatch(r"[0-9]{2}([0-9]{3}([0-9]{2})?)?", self.area):
            raise ValueError("Unsupported area")
        authorities = {c.authority for c in self.sources}
        if "provider" in authorities or (self.claim == "binding" and "primary" not in authorities):
            raise ValueError("Unsupported legal authority")
        if self.claim == "procedure" and not authorities.intersection({"court", "primary"}):
            raise ValueError("Missing court authority")
        return self


class Office(StrictText):
    latitude: float = Field(ge=-90, le=90, strict=True, allow_inf_nan=False)
    longitude: float = Field(ge=-180, le=180, strict=True, allow_inf_nan=False)


class Offering(StrictText):
    kind: Literal["program"]
    entry: Submission
    county_limits: dict[str, list[str]] = Field(default_factory=dict)
    sources: list[Citation] = Field(min_length=1, max_length=20)
    risk: Literal["ordinary", "changing", "emergency"]
    instructions: str
    cost: str
    exclusions: str
    accepting_inquiries: Literal[True]
    phone: str | None = Field(default=None, pattern=r"^\+1[0-9]{10}$")
    visit: str | None = None
    office: Office | None = None
    languages: list[str] = Field(default_factory=list, max_length=100)
    access: list[str] = Field(default_factory=list, max_length=30)

    @model_validator(mode="after")
    def provider(self) -> Self:
        for city, counties in self.county_limits.items():
            if (
                city not in self.entry.areas
                or not re.fullmatch(r"[0-9]{7}", city)
                or city[:2] in self.entry.areas
                or not counties
                or len(set(counties)) != len(counties)
                or any(
                    not re.fullmatch(r"[0-9]{5}", county)
                    or county[:2] != city[:2]
                    or county in self.entry.areas
                    for county in counties
                )
            ):
                raise ValueError("Specify distinct county portions without broader coverage")
        if self.office and not self.visit:
            raise ValueError("Only include coordinates for a public visit address")
        if not any(
            s.url == self.entry.evidence_url and s.authority in {"provider", "agency", "court"}
            for s in self.sources
        ):
            raise ValueError("Missing direct evidence for the offering")
        return self


Content = Guidance | Offering


def validate_window(item: Content, checked: datetime, due: datetime) -> None:
    days = {"ordinary": 30 if isinstance(item, Offering) else 90, "changing": 7, "emergency": 1}
    if not checked < due <= checked + timedelta(days=days[item.risk]):
        raise ValueError("Review interval exceeds risk limit")
    if any(not s.current(checked) or s.recheck < due for s in item.sources):
        raise ValueError("Evidence does not cover review interval")
    if isinstance(item, Guidance) and (
        checked < item.effective or item.sunset and due > item.sunset
    ):
        raise ValueError("Outside effective period")
