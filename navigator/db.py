from collections.abc import Iterator
from functools import lru_cache

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL, Engine, create_engine
from sqlalchemy.orm import DeclarativeBase, Session


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", hide_input_in_errors=True)
    postgres_host: str = "127.0.0.1"
    postgres_port: int = Field(default=55432, ge=1, le=65535)
    postgres_password: SecretStr = Field(min_length=1)
    postgres_db: str = "navigator"
    postgres_user: str = "navigator"

    def url(self) -> URL:
        return URL.create(
            "postgresql+psycopg",
            self.postgres_user,
            self.postgres_password.get_secret_value(),
            self.postgres_host,
            self.postgres_port,
            self.postgres_db,
        )


class Base(DeclarativeBase):
    pass


@lru_cache
def engine() -> Engine:
    return create_engine(
        Settings().url(),
        pool_pre_ping=True,
        hide_parameters=True,
        connect_args={"connect_timeout": 4},
    )


def session() -> Iterator[Session]:
    with Session(engine()) as db:
        yield db
