"""Mapped catalog and directory records."""

from sqlalchemy import CheckConstraint, ForeignKey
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
