from uuid import uuid4

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy.orm import Session

from navigator.db import engine


@pytest.fixture(scope="session")
def connection():
    schema = "test_" + uuid4().hex
    with engine().connect() as conn:
        with conn.begin():
            conn.exec_driver_sql(f"CREATE SCHEMA {schema}")
            conn.exec_driver_sql(f"SET LOCAL search_path TO {schema}")
            config = Config("alembic.ini")
            config.attributes["connection"] = conn
            command.upgrade(config, "head")
            yield conn
            conn.rollback()


@pytest.fixture
def db(connection):
    # Endpoint commits may release their own savepoint. Keep an outer test boundary.
    boundary = connection.begin_nested()
    with Session(connection, join_transaction_mode="create_savepoint") as session:
        yield session
        session.rollback()
    boundary.rollback()


@pytest.fixture
def client(db):
    from fastapi.testclient import TestClient

    from navigator.api import app
    from navigator.db import session

    app.dependency_overrides[session] = lambda: db
    try:
        with TestClient(app) as http:
            yield http
    finally:
        app.dependency_overrides.clear()
