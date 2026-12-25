"""Create the rental issue catalog

Revision ID: 4277a95ab882
Revises:
Create Date: 2026-12-24 22:34:46.221024

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "4277a95ab882"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "issue_group",
        sa.Column("code", sa.String(), nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.CheckConstraint("code ~ '^G[0-9]+$'"),
        sa.PrimaryKeyConstraint("code"),
        sa.UniqueConstraint("title"),
    )
    op.create_table(
        "issue",
        sa.Column("code", sa.String(), nullable=False),
        sa.Column("group_code", sa.String(), nullable=False),
        sa.Column("slug", sa.String(), nullable=False),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("description", sa.String(), nullable=False),
        sa.Column("example", sa.String(), nullable=False),
        sa.CheckConstraint("code ~ '^I[0-9]+$'"),
        sa.CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'"),
        sa.ForeignKeyConstraint(
            ["group_code"],
            ["issue_group.code"],
        ),
        sa.PrimaryKeyConstraint("code"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index(op.f("ix_issue_group_code"), "issue", ["group_code"], unique=False)
    op.create_table(
        "issue_link",
        sa.Column("origin", sa.String(), nullable=False),
        sa.Column("target", sa.String(), nullable=False),
        sa.CheckConstraint("origin <> target"),
        sa.ForeignKeyConstraint(
            ["origin"],
            ["issue.code"],
        ),
        sa.ForeignKeyConstraint(
            ["target"],
            ["issue.code"],
        ),
        sa.PrimaryKeyConstraint("origin", "target"),
    )
    op.create_table(
        "issue_term",
        sa.Column("issue", sa.String(), nullable=False),
        sa.Column("term", sa.String(), nullable=False),
        sa.ForeignKeyConstraint(
            ["issue"],
            ["issue.code"],
        ),
        sa.PrimaryKeyConstraint("issue", "term"),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table("issue_term")
    op.drop_table("issue_link")
    op.drop_index(op.f("ix_issue_group_code"), table_name="issue")
    op.drop_table("issue")
    op.drop_table("issue_group")
