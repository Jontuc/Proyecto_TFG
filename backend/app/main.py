"""FastAPI application entrypoint."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401
from app.config import get_settings
from app.database import engine
from app.models.base import Base
from app.routers import alerts, dashboard, executions, orchestration, processes

settings = get_settings()
app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    """Create tables for the prototype (use Alembic in real deployments)."""

    Base.metadata.create_all(bind=engine)


app.include_router(processes.router)
app.include_router(executions.router)
app.include_router(dashboard.router)
app.include_router(alerts.router)
app.include_router(orchestration.router)


@app.get("/")
def healthcheck() -> dict:
    """Basic health endpoint."""

    return {"message": f"{settings.app_name} running"}
