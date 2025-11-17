"""Schemas powering dashboard endpoints."""

from datetime import datetime

from pydantic import BaseModel

from app.models.monitoring import ExecutionStatus, ProcessCriticality


class DashboardExecutionSummary(BaseModel):
    execution_id: int
    start_time: datetime
    end_time: datetime | None
    duration_seconds: float | None
    status: ExecutionStatus


class DashboardProcessSummary(BaseModel):
    process_id: int
    process_name: str
    criticality: ProcessCriticality
    owner_email: str | None
    last_execution: DashboardExecutionSummary | None
    success_count: int
    failure_count: int
    running_count: int


class DashboardTimelinePoint(BaseModel):
    date_bucket: str
    status: ExecutionStatus
    total: int
