from sqlalchemy import inspect


def test_migration_isolation(connection):
    assert connection.exec_driver_sql("select current_schema()").scalar().startswith("test_")
    assert "alembic_version" in inspect(connection).get_table_names()
