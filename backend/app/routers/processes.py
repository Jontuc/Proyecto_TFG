"""Endpoints for managing monitored processes (HU-005)."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.monitoring import MonitoredProcess, ProcessCriticality
from app.schemas.processes import ProcessCreate, ProcessOut, ProcessUpdate

router = APIRouter(prefix="/processes", tags=["Processes"])


@router.get("", response_model=List[ProcessOut])
def list_processes(
    is_active: bool | None = Query(None),
    criticality: ProcessCriticality | None = Query(None),
    search: str | None = Query(None, description="Filter by process name"),
    db: Session = Depends(get_db),
):
    query = db.query(MonitoredProcess)
    if is_active is not None:
        query = query.filter(MonitoredProcess.is_active == is_active)
    if criticality:
        query = query.filter(MonitoredProcess.criticality == criticality)
    if search:
        query = query.filter(MonitoredProcess.name.ilike(f"%{search}%"))
    return query.order_by(MonitoredProcess.name).all()


@router.post("", response_model=ProcessOut, status_code=status.HTTP_201_CREATED)
def create_process(payload: ProcessCreate, db: Session = Depends(get_db)):
    if db.query(MonitoredProcess).filter(MonitoredProcess.name == payload.name).first():
        raise HTTPException(status_code=400, detail="Ya existe un proceso con ese nombre")
    process = MonitoredProcess(**payload.dict())
    db.add(process)
    db.commit()
    db.refresh(process)
    return process


@router.put("/{process_id}", response_model=ProcessOut)
def update_process(process_id: int, payload: ProcessUpdate, db: Session = Depends(get_db)):
    process = db.get(MonitoredProcess, process_id)
    if not process:
        raise HTTPException(status_code=404, detail="Proceso no encontrado")
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(process, field, value)
    db.commit()
    db.refresh(process)
    return process


@router.delete("/{process_id}", response_model=ProcessOut)
def deactivate_process(process_id: int, db: Session = Depends(get_db)):
    process = db.get(MonitoredProcess, process_id)
    if not process:
        raise HTTPException(status_code=404, detail="Proceso no encontrado")
    process.is_active = False
    db.commit()
    db.refresh(process)
    return process
