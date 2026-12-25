"""Mapped catalog and directory records."""

from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    func,
    text,
)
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
            "(state IS NULL AND code ~ '^[0-9]{2}$') OR (state IS NOT NULL AND code ~ '^[0-9]{5}$' AND state = left(code,2))"
        ),
        CheckConstraint("abbreviation ~ '^[A-Z]{2}$' AND length(trim(name)) > 0"),
        Index("area_children", "edition", "state", "name"),
    )
