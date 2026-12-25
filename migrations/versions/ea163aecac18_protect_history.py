"""Reject edits to historical evidence and decisions."""

from alembic import op

revision = "ea163aecac18"
down_revision = "d688aa5b70f4"
branch_labels = None
depends_on = None

tables = ("editorial_edition", "decision")


def upgrade() -> None:
    op.execute("""
        CREATE FUNCTION protect_history() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
            RAISE EXCEPTION 'Create a new editorial version or decision';
        END;
        $$
    """)
    for table in tables:
        op.execute(f"""CREATE TRIGGER immutable_history BEFORE UPDATE OR DELETE OR TRUNCATE
        ON {table} FOR EACH STATEMENT EXECUTE FUNCTION protect_history()""")


def downgrade() -> None:
    for table in tables:
        op.execute(f"DROP TRIGGER immutable_history ON {table}")
    op.execute("DROP FUNCTION protect_history()")
