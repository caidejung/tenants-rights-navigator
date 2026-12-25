"""Private operator authorization. Never accept a caller-supplied identity."""

from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from .models import Permission


def login(db: Session) -> str:
    return str(db.scalar(text("SELECT session_user")))


def require(db: Session, role: str, areas: set[str]) -> str:
    actor = login(db)
    grants = set(
        db.scalars(
            select(Permission.scope).where(
                Permission.login == actor,
                Permission.role == role,
                Permission.expires > func.clock_timestamp(),
            )
        )
    )
    if not areas or ("*" not in grants and not areas <= grants):
        raise PermissionError("Active permission required for the full territory")
    return actor
