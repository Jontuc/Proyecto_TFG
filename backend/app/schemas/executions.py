"""Pydantic schemas for execution logs."""

from datetime import datetime

from pydantic import BaseModel

from app.models.monitoring import ExecutionStatus


class ExecutionCreate(BaseModel):
    monitored_process_id: int
    start_time: datetime
    end_time: datetime | None = None
    status: ExecutionStatus
    error_code: str | None = None
    error_message: str | None = None
    source_system: str | None = "Power BI REST API"


class ExecutionOut(BaseModel):
    id: int
    monitored_process_id: int
    start_time: datetime
    end_time: datetime | None
    duration_seconds: float | None
    status: ExecutionStatus
    error_code: str | None
    error_message: str | None
    source_system: str | None

    class Config:
        orm_mode = True
