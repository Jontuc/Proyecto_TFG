"""Orchestration rule endpoints (HU-004)."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.monitoring import MonitoredProcess, OrchestrationRule
from app.schemas.orchestration import OrchestrationRuleCreate, OrchestrationRuleOut

router = APIRouter(prefix="/orchestration-rules", tags=["Orchestration"])


@router.get("", response_model=List[OrchestrationRuleOut])
def list_orchestration_rules(db: Session = Depends(get_db)):
    return db.query(OrchestrationRule).all()


@router.post("", response_model=OrchestrationRuleOut, status_code=status.HTTP_201_CREATED)
def create_orchestration_rule(payload: OrchestrationRuleCreate, db: Session = Depends(get_db)):
    if payload.predecessor_process_id == payload.successor_process_id:
        raise HTTPException(status_code=400, detail="Un proceso no puede depender de si mismo")
    for pid in (payload.predecessor_process_id, payload.successor_process_id):
        if not db.get(MonitoredProcess, pid):
            raise HTTPException(status_code=404, detail=f"Proceso {pid} inexistente")
    rule = OrchestrationRule(**payload.dict())
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return rule


@router.delete("/{rule_id}", response_model=OrchestrationRuleOut)
def delete_orchestration_rule(rule_id: int, db: Session = Depends(get_db)):
    rule = db.get(OrchestrationRule, rule_id)
    if not rule:
        raise HTTPException(status_code=404, detail="Regla no encontrada")
    db.delete(rule)
    db.commit()
    return rule
