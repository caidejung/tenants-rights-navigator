"""Keep dated geographic releases and county parentage

Revision ID: d8853cf8d3cf
Revises: 4277a95ab882
Create Date: 2026-12-24 22:36:10.837834

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "d8853cf8d3cf"
down_revision: str | Sequence[str] | None = "4277a95ab882"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "geo_release",
        sa.Column("edition", sa.String(), nullable=False),
        sa.Column("digest", sa.String(), nullable=False),
        sa.Column("reference_digest", sa.String(), nullable=False),
        sa.Column("source_url", sa.String(), nullable=False),
        sa.Column("reference_url", sa.String(), nullable=False),
        sa.Column(
            "imported_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("active", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("edition"),
    )
    op.create_index(
        "one_active_release",
        "geo_release",
        ["active"],
        unique=True,
        postgresql_where=sa.text("active"),
    )
    op.create_table(
        "area",
        sa.Column("edition", sa.String(), nullable=False),
        sa.Column("code", sa.String(), nullable=False),
        sa.Column("state", sa.String(), nullable=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("abbreviation", sa.String(), nullable=False),
        sa.CheckConstraint(
            "(state IS NULL AND code ~ '^[0-9]{2}$') OR (state IS NOT NULL AND code ~ '^[0-9]{5}$' AND state = left(code,2))"
        ),
        sa.CheckConstraint("abbreviation ~ '^[A-Z]{2}$' AND length(trim(name)) > 0"),
        sa.ForeignKeyConstraint(
            ["edition", "state"],
            ["area.edition", "area.code"],
        ),
        sa.ForeignKeyConstraint(
            ["edition"],
            ["geo_release.edition"],
        ),
        sa.PrimaryKeyConstraint("edition", "code"),
    )
    op.create_index("area_children", "area", ["edition", "state", "name"], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index("area_children", table_name="area")
    op.drop_table("area")
    op.drop_index(
        "one_active_release", table_name="geo_release", postgresql_where=sa.text("active")
    )
    op.drop_table("geo_release")
