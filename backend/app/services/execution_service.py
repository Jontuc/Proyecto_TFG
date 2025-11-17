"""Execution handling services (HU-001 + HU-004)."""

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.monitoring import ExecutionLog, ExecutionStatus, MonitoredProcess
from app.schemas.executions import ExecutionCreate
from app.services.alert_service import evaluate_alerts_for_execution
from app.services.orchestration_service import resolve_successors, serialize_successors


def create_execution(db: Session, payload: ExecutionCreate) -> dict:
    """Register a new execution and trigger alert/orchestration logic."""

    process = db.get(MonitoredProcess, payload.monitored_process_id)
    if not process or not process.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Proceso no encontrado o inactivo")

    if payload.status == ExecutionStatus.RUNNING:
        overlapping = (
            db.query(ExecutionLog)
            .filter(
                ExecutionLog.monitored_process_id == payload.monitored_process_id,
                ExecutionLog.status == ExecutionStatus.RUNNING,
            )
            .first()
        )
        if overlapping:
            raise HTTPException(status_code=400, detail="Ejecucion ya en curso para el proceso")

    duration = None
    if payload.end_time:
        duration = max((payload.end_time - payload.start_time).total_seconds(), 0)

    execution = ExecutionLog(
        monitored_process_id=payload.monitored_process_id,
        start_time=payload.start_time,
        end_time=payload.end_time,
        duration_seconds=duration,
        status=payload.status,
        error_code=payload.error_code,
        error_message=payload.error_message,
        source_system=payload.source_system,
    )
    db.add(execution)
    db.commit()
    db.refresh(execution)

    alerts = evaluate_alerts_for_execution(db, execution)
    successors = resolve_successors(db, execution)
    for successor in successors:
        # Aqui se integraria la invocacion real a Power BI REST API o pipelines ETL.
        print(f"[ORCHESTRATION] Lanzar ejecucion para {successor.name}")

    return {"execution": execution, "alerts": alerts, "pending_successors": serialize_successors(successors)}
