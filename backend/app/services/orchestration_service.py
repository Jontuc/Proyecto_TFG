"""Basic orchestration helpers (HU-004)."""

from typing import List

from sqlalchemy.orm import Session

from app.models.monitoring import ExecutionLog, ExecutionStatus, MonitoredProcess, OrchestrationCondition, OrchestrationRule


def resolve_successors(db: Session, execution: ExecutionLog) -> List[MonitoredProcess]:
    """Return successor processes that should be triggered after this execution."""

    rules = (
        db.query(OrchestrationRule)
        .filter(OrchestrationRule.predecessor_process_id == execution.monitored_process_id)
        .all()
    )
    successors: list[MonitoredProcess] = []
    for rule in rules:
        if rule.condition == OrchestrationCondition.SUCCESS_ONLY and execution.status != ExecutionStatus.SUCCESS:
            continue
        successors.append(rule.successor_process)
    return successors


def serialize_successors(successors: List[MonitoredProcess]) -> list[dict]:
    """Helper to expose successor info in API responses."""

    return [{"id": proc.id, "name": proc.name, "workspace": proc.workspace_name} for proc in successors]
