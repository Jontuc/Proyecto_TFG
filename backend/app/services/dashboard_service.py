"""Aggregations for dashboard views (HU-002)."""

from datetime import datetime, timedelta
from typing import List

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.monitoring import ExecutionLog, ExecutionStatus, MonitoredProcess
from app.schemas.dashboard import DashboardExecutionSummary, DashboardProcessSummary, DashboardTimelinePoint


def get_dashboard_summary(
    db: Session,
    start_date: datetime | None,
    end_date: datetime | None,
    criticality: str | None,
    status: ExecutionStatus | None,
) -> List[DashboardProcessSummary]:
    """Return aggregated info per process."""

    processes_q = db.query(MonitoredProcess)
    if criticality:
        processes_q = processes_q.filter(MonitoredProcess.criticality == criticality)
    if status:
        processes_q = processes_q.filter(MonitoredProcess.executions.any(ExecutionLog.status == status))

    processes = processes_q.filter(MonitoredProcess.is_active.is_(True)).order_by(MonitoredProcess.name).all()

    summaries: list[DashboardProcessSummary] = []
    for process in processes:
        last_execution = (
            db.query(ExecutionLog)
            .filter(ExecutionLog.monitored_process_id == process.id)
            .order_by(ExecutionLog.start_time.desc())
            .first()
        )
        counts_q = db.query(ExecutionLog.status, func.count(ExecutionLog.id)).filter(
            ExecutionLog.monitored_process_id == process.id
        )
        if start_date:
            counts_q = counts_q.filter(ExecutionLog.start_time >= start_date)
        if end_date:
            counts_q = counts_q.filter(ExecutionLog.start_time <= end_date)
        counts = {row[0]: row[1] for row in counts_q.group_by(ExecutionLog.status).all()}
        summaries.append(
            DashboardProcessSummary(
                process_id=process.id,
                process_name=process.name,
                criticality=process.criticality,
                owner_email=process.owner_email,
                last_execution=DashboardExecutionSummary(
                    execution_id=last_execution.id,
                    start_time=last_execution.start_time,
                    end_time=last_execution.end_time,
                    duration_seconds=last_execution.duration_seconds,
                    status=last_execution.status,
                )
                if last_execution
                else None,
                success_count=counts.get(ExecutionStatus.SUCCESS, 0),
                failure_count=counts.get(ExecutionStatus.FAILED, 0),
                running_count=counts.get(ExecutionStatus.RUNNING, 0),
            )
        )
    return summaries


def get_timeline(db: Session, days: int = 7) -> List[DashboardTimelinePoint]:
    """Simple timeline for charts."""

    min_date = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=days)
    rows = (
        db.query(func.date(ExecutionLog.start_time).label("bucket"), ExecutionLog.status, func.count(ExecutionLog.id))
        .filter(ExecutionLog.start_time >= min_date)
        .group_by("bucket", ExecutionLog.status)
        .order_by("bucket")
        .all()
    )
    return [
        DashboardTimelinePoint(date_bucket=str(row[0]), status=row[1], total=row[2])
        for row in rows
    ]
