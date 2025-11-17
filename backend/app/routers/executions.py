"""Endpoints for execution logs (HU-001)."""

from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.monitoring import ExecutionLog, ExecutionStatus
from app.schemas.executions import ExecutionCreate, ExecutionOut
from app.services.execution_service import create_execution

router = APIRouter(prefix="/executions", tags=["Executions"])


@router.post("", response_model=ExecutionOut)
def register_execution(payload: ExecutionCreate, db: Session = Depends(get_db)):
    """Persist execution and trigger alerts/orch."""

    result = create_execution(db, payload)
    return result["execution"]


@router.get("", response_model=List[ExecutionOut])
def list_executions(
    process_id: int | None = Query(None),
    status: ExecutionStatus | None = Query(None),
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(ExecutionLog)
    if process_id:
        query = query.filter(ExecutionLog.monitored_process_id == process_id)
    if status:
        query = query.filter(ExecutionLog.status == status)
    if start_date:
        query = query.filter(ExecutionLog.start_time >= start_date)
    if end_date:
        query = query.filter(ExecutionLog.start_time <= end_date)
    return query.order_by(ExecutionLog.start_time.desc()).all()
