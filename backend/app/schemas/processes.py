"""Pydantic models for monitored processes."""

from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.models.monitoring import ProcessCriticality


class ProcessBase(BaseModel):
    name: str = Field(..., max_length=255)
    workspace_name: str
    dataset_name: str
    criticality: ProcessCriticality = ProcessCriticality.MEDIUM
    max_expected_duration_seconds: int | None = Field(default=None, ge=0)
    owner_email: EmailStr | None = None
    is_active: bool = True


class ProcessCreate(ProcessBase):
    """Payload for creating a process (HU-005)."""

    pass


class ProcessUpdate(BaseModel):
    """Partial update payload."""

    name: str | None = None
    workspace_name: str | None = None
    dataset_name: str | None = None
    criticality: ProcessCriticality | None = None
    max_expected_duration_seconds: int | None = Field(default=None, ge=0)
    owner_email: EmailStr | None = None
    is_active: bool | None = None


class ProcessOut(ProcessBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True
