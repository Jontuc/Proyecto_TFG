"""Application configuration helpers."""

from functools import lru_cache
from typing import List

from pydantic import BaseSettings, Field


class Settings(BaseSettings):
    """Settings loaded from environment variables or .env file."""

    app_name: str = "BI Refresh Monitor"
    database_url: str = Field(
        "sqlite:///./monitoring.db",
        alias="DATABASE_URL",
        description="SQLAlchemy connection string; replace with SQL Server URL in production.",
    )
    cors_origins: List[str] = Field(default=["http://localhost:5173"], alias="CORS_ORIGINS")

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache
def get_settings() -> Settings:
    """Singleton accessor for settings to avoid re-parsing env vars."""

    return Settings()
