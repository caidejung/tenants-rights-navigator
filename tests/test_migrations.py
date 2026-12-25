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
