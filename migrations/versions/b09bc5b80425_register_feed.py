"""Retain dated HUD publication metadata and failed attempts."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "b09bc5b80425"
down_revision = "c1d5fafb5013"


def upgrade() -> None:
    op.create_table(
        "register_snapshot",
        sa.Column("observed", sa.DateTime(timezone=True), primary_key=True),
        sa.Column("documents", JSONB(), nullable=True),
    )


def downgrade() -> None:
    op.drop_table("register_snapshot")
