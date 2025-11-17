"""Shared FastAPI dependencies."""

from collections.abc import Generator

from sqlalchemy.orm import Session

from app.database import SessionLocal


def get_db() -> Generator[Session, None, None]:
    """Yields a database session for request scope."""

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
