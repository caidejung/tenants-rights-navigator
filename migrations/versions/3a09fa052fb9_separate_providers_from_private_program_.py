"""Separate providers from private program submissions

Revision ID: 3a09fa052fb9
Revises: d8853cf8d3cf
Create Date: 2026-12-24 22:37:52.628320

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "3a09fa052fb9"
down_revision: str | Sequence[str] | None = "d8853cf8d3cf"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "organization",
        sa.Column("key", sa.String(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("website", sa.String(), nullable=False),
        sa.PrimaryKeyConstraint("key"),
    )
    op.create_table(
        "program",
        sa.Column("key", sa.String(), nullable=False),
        sa.Column("operator", sa.String(), nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("description", sa.String(), nullable=False),
        sa.Column("service", sa.String(), nullable=False),
        sa.Column("intake_url", sa.String(), nullable=False),
        sa.Column("evidence_url", sa.String(), nullable=False),
        sa.Column("eligibility", sa.String(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("withdrawn_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(
            ["operator"],
            ["organization.key"],
        ),
        sa.PrimaryKeyConstraint("key"),
    )
    op.create_index(op.f("ix_program_operator"), "program", ["operator"], unique=False)
    op.create_table(
        "program_issue",
        sa.Column("program", sa.String(), nullable=False),
        sa.Column("issue", sa.String(), nullable=False),
        sa.ForeignKeyConstraint(
            ["issue"],
            ["issue.code"],
        ),
        sa.ForeignKeyConstraint(
            ["program"],
            ["program.key"],
        ),
        sa.PrimaryKeyConstraint("program", "issue"),
    )
    op.create_table(
        "program_review",
        sa.Column("program", sa.String(), nullable=False),
        sa.Column("checked_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("reviewer", sa.String(), nullable=False),
        sa.Column("approver", sa.String(), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("disposition", sa.String(), nullable=False),
        sa.CheckConstraint("disposition IN ('approved','disputed','expired')"),
        sa.CheckConstraint("reviewer <> approver AND expires_at > checked_at"),
        sa.ForeignKeyConstraint(
            ["program"],
            ["program.key"],
        ),
        sa.PrimaryKeyConstraint("program", "checked_at"),
    )
    op.create_table(
        "service_area",
        sa.Column("program", sa.String(), nullable=False),
        sa.Column("edition", sa.String(), nullable=False),
        sa.Column("code", sa.String(), nullable=False),
        sa.ForeignKeyConstraint(
            ["edition", "code"],
            ["area.edition", "area.code"],
        ),
        sa.ForeignKeyConstraint(
            ["program"],
            ["program.key"],
        ),
        sa.PrimaryKeyConstraint("program", "edition", "code"),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table("service_area")
    op.drop_table("program_review")
    op.drop_table("program_issue")
    op.drop_index(op.f("ix_program_operator"), table_name="program")
    op.drop_table("program")
    op.drop_table("organization")
