from alembic import context
from navigator.db import Base, engine
from navigator import models  # noqa: F401


def run(connection):
    context.configure(connection=connection, target_metadata=Base.metadata, compare_type=True)
    with context.begin_transaction():
        context.run_migrations()


provided = context.config.attributes.get("connection")
if provided is None:
    with engine().connect() as connection:
        run(connection)
else:
    run(provided)
