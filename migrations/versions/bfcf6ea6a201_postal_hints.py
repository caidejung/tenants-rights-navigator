"""Keep postal suggestions independent of legal and service coverage."""

import sqlalchemy as sa
from alembic import op

revision = "bfcf6ea6a201"
down_revision = "b09bc5b80425"


def upgrade() -> None:
    op.create_table(
        "postal_hint",
        sa.Column("edition", sa.String(), primary_key=True),
        sa.Column("zcta", sa.String(), primary_key=True),
        sa.Column("area", sa.String(), primary_key=True),
        sa.ForeignKeyConstraint(["edition", "area"], ["area.edition", "area.code"]),
        sa.CheckConstraint("zcta ~ '^[0-9]{5}$'"),
    )


def downgrade() -> None:
    op.drop_table("postal_hint")
