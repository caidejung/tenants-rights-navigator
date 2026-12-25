from sqlalchemy import inspect


def test_migration_isolation(connection):
    assert connection.exec_driver_sql("select current_schema()").scalar().startswith("test_")
    assert "alembic_version" in inspect(connection).get_table_names()


def test_directory_foreign_keys(connection):
    schema = inspect(connection)
    assert {k["referred_table"] for k in schema.get_foreign_keys("service_area")} == {
        "area",
        "program",
    }
    assert {k["referred_table"] for k in schema.get_foreign_keys("program_issue")} == {
        "issue",
        "program",
    }


def test_reversible_in_disposable_schema(connection):
    from alembic import command
    from alembic.config import Config

    from navigator.db import Base

    assert connection.exec_driver_sql("select current_schema()").scalar().startswith("test_")
    config = Config("alembic.ini")
    config.attributes["connection"] = connection
    with connection.begin_nested() as savepoint:
        command.downgrade(config, "base")
        assert set(inspect(connection).get_table_names()) == {"alembic_version"}
        command.upgrade(config, "head")
        assert set(inspect(connection).get_table_names()) == set(Base.metadata.tables) | {
            "alembic_version"
        }
        savepoint.rollback()


def test_immutable_history(connection):
    import pytest
    from sqlalchemy.exc import DBAPIError

    for table in ("decision", "editorial_edition"):
        for operation in ("DELETE FROM", "UPDATE"):
            suffix = " SET version = 2" if operation == "UPDATE" else ""
            with pytest.raises(DBAPIError, match="new editorial"), connection.begin_nested():
                connection.exec_driver_sql(f"{operation} {table}{suffix}")
