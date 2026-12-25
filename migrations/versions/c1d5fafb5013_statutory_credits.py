"""Record the public law identifiers listed by the publisher for each section."""

import sqlalchemy as sa
from alembic import op

revision = "c1d5fafb5013"
down_revision = "09655801b407"


def upgrade() -> None:
    op.add_column("source_check", sa.Column("credits", sa.ARRAY(sa.String()), nullable=True))


def downgrade() -> None:
    op.drop_column("source_check", "credits")
