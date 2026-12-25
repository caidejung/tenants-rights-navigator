"""Validation shared by private intake and public reads."""

from datetime import datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, HttpUrl, field_validator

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
