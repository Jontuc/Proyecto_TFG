"""Schemas for alert rules and events."""

from datetime import datetime

from pydantic import BaseModel

from app.models.monitoring import AlertStatus, AlertType


class AlertRuleBase(BaseModel):
    monitored_process_id: int
    alert_type: AlertType
    threshold_value: float | None = None
    is_active: bool = True


class AlertRuleCreate(AlertRuleBase):
    pass


class AlertRuleUpdate(BaseModel):
    threshold_value: float | None = None
    is_active: bool | None = None


class AlertRuleOut(AlertRuleBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True


class AlertEventOut(BaseModel):
    id: int
    monitored_process_id: int
    execution_log_id: int | None
    alert_rule_id: int | None
    alert_message: str
    status: AlertStatus
    created_at: datetime

    class Config:
        orm_mode = True
