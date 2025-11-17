"""SQLAlchemy models for monitoring entities."""

from __future__ import annotations

import enum
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class ProcessCriticality(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class ExecutionStatus(str, enum.Enum):
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"
    RUNNING = "RUNNING"
    CANCELLED = "CANCELLED"
    PENDING = "PENDING"


class AlertType(str, enum.Enum):
    ON_FAILURE = "ON_FAILURE"
    ON_LONG_DURATION = "ON_LONG_DURATION"
    ON_CONSECUTIVE_ERRORS = "ON_CONSECUTIVE_ERRORS"


class AlertStatus(str, enum.Enum):
    PENDING = "PENDING"
    SENT = "SENT"
    ACKNOWLEDGED = "ACKNOWLEDGED"


class OrchestrationCondition(str, enum.Enum):
    ALWAYS = "ALWAYS"
    SUCCESS_ONLY = "SUCCESS_ONLY"


class MonitoredProcess(TimestampMixin, Base):
    """Processes or datasets under monitoring (HU-005)."""

    __tablename__ = "monitored_process"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    workspace_name: Mapped[str] = mapped_column(String(255), nullable=False)
    dataset_name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    criticality: Mapped[ProcessCriticality] = mapped_column(
        Enum(ProcessCriticality), default=ProcessCriticality.MEDIUM, nullable=False
    )
    max_expected_duration_seconds: Mapped[int | None] = mapped_column(Integer)
    owner_email: Mapped[str | None] = mapped_column(String(255))

    executions = relationship("ExecutionLog", back_populates="process", cascade="all, delete-orphan")
    alert_rules = relationship("AlertRule", back_populates="process", cascade="all, delete-orphan")
    predecessor_rules = relationship(
        "OrchestrationRule",
        back_populates="predecessor_process",
        foreign_keys="OrchestrationRule.predecessor_process_id",
    )
    successor_rules = relationship(
        "OrchestrationRule",
        back_populates="successor_process",
        foreign_keys="OrchestrationRule.successor_process_id",
    )


class ExecutionLog(Base):
    """Refresh execution log (HU-001)."""

    __tablename__ = "execution_log"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    monitored_process_id: Mapped[int] = mapped_column(ForeignKey("monitored_process.id"), nullable=False)
    start_time: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    end_time: Mapped[datetime | None] = mapped_column(DateTime)
    duration_seconds: Mapped[float | None] = mapped_column(Float)
    status: Mapped[ExecutionStatus] = mapped_column(Enum(ExecutionStatus), nullable=False)
    error_code: Mapped[str | None] = mapped_column(String(100))
    error_message: Mapped[str | None] = mapped_column(Text)
    source_system: Mapped[str | None] = mapped_column(String(255), default="Power BI REST API")

    process = relationship("MonitoredProcess", back_populates="executions")
    alert_events = relationship("AlertEvent", back_populates="execution", cascade="all, delete-orphan")


class AlertRule(TimestampMixin, Base):
    """Configurable alert rule per process (HU-003)."""

    __tablename__ = "alert_rule"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    monitored_process_id: Mapped[int] = mapped_column(ForeignKey("monitored_process.id"), nullable=False)
    alert_type: Mapped[AlertType] = mapped_column(Enum(AlertType), nullable=False)
    threshold_value: Mapped[float | None] = mapped_column(Float)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    process = relationship("MonitoredProcess", back_populates="alert_rules")
    alert_events = relationship("AlertEvent", back_populates="alert_rule")


class AlertEvent(Base):
    """Alert triggered after evaluating alert rules."""

    __tablename__ = "alert_event"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    monitored_process_id: Mapped[int] = mapped_column(ForeignKey("monitored_process.id"), nullable=False)
    execution_log_id: Mapped[int | None] = mapped_column(ForeignKey("execution_log.id"))
    alert_rule_id: Mapped[int | None] = mapped_column(ForeignKey("alert_rule.id"))
    alert_message: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[AlertStatus] = mapped_column(Enum(AlertStatus), default=AlertStatus.PENDING, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    process = relationship("MonitoredProcess")
    execution = relationship("ExecutionLog", back_populates="alert_events")
    alert_rule = relationship("AlertRule", back_populates="alert_events")


class OrchestrationRule(Base):
    """Basic sequencing rules (HU-004)."""

    __tablename__ = "orchestration_rule"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    predecessor_process_id: Mapped[int] = mapped_column(ForeignKey("monitored_process.id"), nullable=False)
    successor_process_id: Mapped[int] = mapped_column(ForeignKey("monitored_process.id"), nullable=False)
    condition: Mapped[OrchestrationCondition] = mapped_column(
        Enum(OrchestrationCondition), default=OrchestrationCondition.SUCCESS_ONLY, nullable=False
    )

    predecessor_process = relationship(
        "MonitoredProcess", foreign_keys=[predecessor_process_id], back_populates="predecessor_rules"
    )
    successor_process = relationship(
        "MonitoredProcess", foreign_keys=[successor_process_id], back_populates="successor_rules"
    )
