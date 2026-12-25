"""Mapped catalog and directory records."""

from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    String,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


class IssueGroup(Base):
    __tablename__ = "issue_group"
    code: Mapped[str] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(unique=True)
    __table_args__ = (CheckConstraint("code ~ '^G[0-9]+$'"),)


class Issue(Base):
    __tablename__ = "issue"
    code: Mapped[str] = mapped_column(primary_key=True)
    group_code: Mapped[str] = mapped_column(ForeignKey("issue_group.code"), index=True)
    slug: Mapped[str] = mapped_column(unique=True)
    title: Mapped[str]
    description: Mapped[str]
    example: Mapped[str]
    __table_args__ = (
        CheckConstraint("code ~ '^I[0-9]+$'"),
        CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'"),
    )


class IssueTerm(Base):
    __tablename__ = "issue_term"
    issue: Mapped[str] = mapped_column(ForeignKey("issue.code"), primary_key=True)
    term: Mapped[str] = mapped_column(primary_key=True)


class IssueLink(Base):
    __tablename__ = "issue_link"
    origin: Mapped[str] = mapped_column(ForeignKey("issue.code"), primary_key=True)
    target: Mapped[str] = mapped_column(ForeignKey("issue.code"), primary_key=True)
    __table_args__ = (CheckConstraint("origin <> target"),)


class Release(Base):
    __tablename__ = "geo_release"
    edition: Mapped[str] = mapped_column(primary_key=True)
    digest: Mapped[str]
    reference_digest: Mapped[str]
    source_url: Mapped[str]
    reference_url: Mapped[str]
    imported_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    active: Mapped[bool] = mapped_column(default=False)
    __table_args__ = (
        Index("one_active_release", "active", unique=True, postgresql_where=text("active")),
    )


class Area(Base):
    __tablename__ = "area"
    edition: Mapped[str] = mapped_column(ForeignKey("geo_release.edition"), primary_key=True)
    code: Mapped[str] = mapped_column(primary_key=True)
    state: Mapped[str | None]
    name: Mapped[str]
    abbreviation: Mapped[str]
    __table_args__ = (
        ForeignKeyConstraint(["edition", "state"], ["area.edition", "area.code"]),
        CheckConstraint(
            "(state IS NULL AND code ~ '^[0-9]{2}$') OR (state IS NOT NULL AND code ~ '^[0-9]{5}([0-9]{2})?$' AND state = left(code,2))"
        ),
        CheckConstraint("abbreviation ~ '^[A-Z]{2}$' AND length(trim(name)) > 0"),
        Index("area_children", "edition", "state", "name"),
    )


class Organization(Base):
    __tablename__ = "organization"
    key: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    website: Mapped[str]


class Program(Base):
    __tablename__ = "program"
    key: Mapped[str] = mapped_column(primary_key=True)
    operator: Mapped[str] = mapped_column(ForeignKey("organization.key"), index=True)
    title: Mapped[str]
    description: Mapped[str]
    service: Mapped[str]
    intake_url: Mapped[str]
    evidence_url: Mapped[str]
    eligibility: Mapped[str | None]
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    withdrawn_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class ProgramIssue(Base):
    __tablename__ = "program_issue"
    program: Mapped[str] = mapped_column(ForeignKey("program.key"), primary_key=True)
    issue: Mapped[str] = mapped_column(ForeignKey("issue.code"), primary_key=True)


class ServiceArea(Base):
    __tablename__ = "service_area"
    program: Mapped[str] = mapped_column(ForeignKey("program.key"), primary_key=True)
    edition: Mapped[str] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(primary_key=True)
    __table_args__ = (ForeignKeyConstraint(["edition", "code"], ["area.edition", "area.code"]),)


class Review(Base):
    __tablename__ = "program_review"
    program: Mapped[str] = mapped_column(ForeignKey("program.key"), primary_key=True)
    checked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), primary_key=True)
    reviewer: Mapped[str]
    approver: Mapped[str]
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    disposition: Mapped[str]
    __table_args__ = (
        CheckConstraint("reviewer <> approver AND expires_at > checked_at"),
        CheckConstraint("disposition IN ('approved','disputed','expired')"),
    )


class Edition(Base):
    """Immutable editorial submission. The highest version replaces all earlier ones."""

    __tablename__ = "editorial_edition"
    kind: Mapped[str] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(primary_key=True)
    version: Mapped[int] = mapped_column(primary_key=True)
    author: Mapped[str]
    rationale: Mapped[str]
    submitted: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.clock_timestamp()
    )
    payload: Mapped[dict[str, object]] = mapped_column(JSONB)
    __table_args__ = (
        CheckConstraint("kind IN ('program','guidance') AND version > 0"),
        CheckConstraint("jsonb_typeof(payload) = 'object'"),
    )


class Decision(Base):
    __tablename__ = "decision"
    kind: Mapped[str] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(primary_key=True)
    version: Mapped[int] = mapped_column(primary_key=True)
    action: Mapped[str] = mapped_column(primary_key=True)
    actor: Mapped[str]
    reason: Mapped[str]
    at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.clock_timestamp()
    )
    due: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    __table_args__ = (
        ForeignKeyConstraint(
            ["kind", "key", "version"],
            ["editorial_edition.kind", "editorial_edition.key", "editorial_edition.version"],
        ),
        CheckConstraint("action IN ('verify','approve','publish','withdraw','dispute')"),
        CheckConstraint("(action = 'verify') = (due IS NOT NULL) AND (due IS NULL OR due > at)"),
        Index("decision_due", "due", postgresql_where=text("due IS NOT NULL")),
    )


class Permission(Base):
    __tablename__ = "editorial_permission"
    login: Mapped[str] = mapped_column(primary_key=True)
    role: Mapped[str] = mapped_column(primary_key=True)
    scope: Mapped[str] = mapped_column(primary_key=True)
    expires: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    __table_args__ = (
        CheckConstraint(
            "role IN ('author','legal','provider','editor','publisher','duty','reader')"
        ),
        CheckConstraint(
            "scope ~ '^(US|[0-9]{2}|[0-9]{5}|[0-9]{7}|[*])$' AND (role <> 'legal' OR scope <> '*')"
        ),
    )


class Signal(Base):
    __tablename__ = "correction_signal"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str]
    key: Mapped[str]
    version: Mapped[int]
    reason: Mapped[str]
    received: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.clock_timestamp()
    )
    resolved: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    editor: Mapped[str | None]
    disposition: Mapped[str | None]
    __table_args__ = (
        Index(
            "one_open_signal",
            "kind",
            "key",
            "version",
            "reason",
            unique=True,
            postgresql_where=text("resolved IS NULL"),
        ),
        ForeignKeyConstraint(
            ["kind", "key", "version"],
            ["editorial_edition.kind", "editorial_edition.key", "editorial_edition.version"],
        ),
        CheckConstraint("reason IN ('contact','scope','outdated','access')"),
        CheckConstraint("num_nonnulls(resolved,editor,disposition) IN (0,3)"),
    )


class Locality(Base):
    __tablename__ = "locality"
    edition: Mapped[str] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(primary_key=True)
    latitude: Mapped[float]
    longitude: Mapped[float]
    __table_args__ = (
        ForeignKeyConstraint(["edition", "code"], ["area.edition", "area.code"]),
        CheckConstraint(
            "length(code)=7 AND latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180"
        ),
    )


class CountyPart(Base):
    __tablename__ = "county_part"
    edition: Mapped[str] = mapped_column(primary_key=True)
    place: Mapped[str] = mapped_column(primary_key=True)
    county: Mapped[str] = mapped_column(primary_key=True)
    __table_args__ = (
        ForeignKeyConstraint(["edition", "place"], ["locality.edition", "locality.code"]),
        ForeignKeyConstraint(["edition", "county"], ["area.edition", "area.code"]),
        CheckConstraint("length(county)=5 AND left(place,2)=left(county,2)"),
    )


class SourceCheck(Base):
    """Observations of an official publisher, independent of human approval."""

    __tablename__ = "source_check"
    url: Mapped[str] = mapped_column(primary_key=True)
    observed: Mapped[datetime] = mapped_column(DateTime(timezone=True), primary_key=True)
    digest: Mapped[str | None]
    currency: Mapped[str | None]
    credits: Mapped[list[str] | None] = mapped_column(ARRAY(String))
    outcome: Mapped[str]
    __table_args__ = (
        CheckConstraint("outcome IN ('initial','unchanged','changed','unavailable')"),
        CheckConstraint("(digest IS NULL) = (outcome='unavailable')"),
    )


class RegisterSnapshot(Base):
    __tablename__ = "register_snapshot"
    observed: Mapped[datetime] = mapped_column(DateTime(timezone=True), primary_key=True)
    documents: Mapped[list[dict[str, str]] | None] = mapped_column(JSONB(none_as_null=True))


class PostalHint(Base):
    """Area suggestions only. No tenant input is stored here."""

    __tablename__ = "postal_hint"
    edition: Mapped[str] = mapped_column(primary_key=True)
    zcta: Mapped[str] = mapped_column(primary_key=True)
    area: Mapped[str] = mapped_column(primary_key=True)
    __table_args__ = (
        ForeignKeyConstraint(["edition", "area"], ["area.edition", "area.code"]),
        CheckConstraint("zcta ~ '^[0-9]{5}$'"),
    )
