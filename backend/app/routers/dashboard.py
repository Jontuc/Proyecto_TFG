"""Dashboard endpoints (HU-002)."""

from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.monitoring import ExecutionStatus
from app.schemas.dashboard import DashboardProcessSummary, DashboardTimelinePoint
from app.services.dashboard_service import get_dashboard_summary, get_timeline

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=list[DashboardProcessSummary])
def dashboard_summary(
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    criticality: str | None = Query(None),
    status: ExecutionStatus | None = Query(None),
    db: Session = Depends(get_db),
):
    return get_dashboard_summary(db, start_date, end_date, criticality, status)


@router.get("/timeline", response_model=list[DashboardTimelinePoint])
def dashboard_timeline(days: int = Query(7, ge=1, le=60), db: Session = Depends(get_db)):
    return get_timeline(db, days)
