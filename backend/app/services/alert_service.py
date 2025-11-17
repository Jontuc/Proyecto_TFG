"""Alert evaluation helpers (HU-003)."""

from __future__ import annotations

from typing import List

from sqlalchemy.orm import Session

from app.models.monitoring import (
    AlertEvent,
    AlertRule,
    AlertStatus,
    AlertType,
    ExecutionLog,
    ExecutionStatus,
    MonitoredProcess,
)


def evaluate_alerts_for_execution(db: Session, execution: ExecutionLog) -> List[AlertEvent]:
    """Evaluate alert rules whenever an execution is stored."""

    process: MonitoredProcess = execution.process
    active_rules = (
        db.query(AlertRule)
        .filter(AlertRule.monitored_process_id == process.id, AlertRule.is_active.is_(True))
        .all()
    )
    generated: list[AlertEvent] = []

    for rule in active_rules:
        if rule.alert_type == AlertType.ON_FAILURE:
            if execution.status == ExecutionStatus.FAILED:
                generated.append(_create_alert(db, execution, rule, "Fallo de actualizacion detectado"))

        elif rule.alert_type == AlertType.ON_LONG_DURATION:
            threshold = rule.threshold_value or process.max_expected_duration_seconds
            if threshold and execution.duration_seconds and execution.duration_seconds > threshold:
                msg = f"Ejecucion supero umbral ({execution.duration_seconds:.1f}s > {threshold:.1f}s)"
                generated.append(_create_alert(db, execution, rule, msg))

        elif rule.alert_type == AlertType.ON_CONSECUTIVE_ERRORS:
            threshold = int(rule.threshold_value or 2)
            recent = (
                db.query(ExecutionLog)
                .filter(ExecutionLog.monitored_process_id == process.id)
                .order_by(ExecutionLog.start_time.desc())
                .limit(threshold)
                .all()
            )
            if len(recent) == threshold and all(r.status == ExecutionStatus.FAILED for r in recent):
                generated.append(_create_alert(db, execution, rule, f"{threshold} fallos consecutivos"))

    if process.max_expected_duration_seconds and execution.duration_seconds:
        if execution.duration_seconds > process.max_expected_duration_seconds and not any(
            r.alert_type == AlertType.ON_LONG_DURATION for r in active_rules
        ):
            generated.append(
                _create_alert(
                    db,
                    execution,
                    None,
                    "Duracion supero max_expected_duration_seconds",
                )
            )

    db.commit()
    for event in generated:
        send_alert_notification(event)
    return generated


def _create_alert(db: Session, execution: ExecutionLog, rule: AlertRule | None, message: str) -> AlertEvent:
    event = AlertEvent(
        monitored_process_id=execution.monitored_process_id,
        execution_log_id=execution.id,
        alert_rule_id=rule.id if rule else None,
        alert_message=message,
        status=AlertStatus.PENDING,
    )
    db.add(event)
    db.flush()
    return event


def send_alert_notification(event: AlertEvent) -> None:
    """Hook to integrate with email/Teams/Slack (simulated by console log)."""

    print(f"[ALERT] Process {event.monitored_process_id}: {event.alert_message}")
