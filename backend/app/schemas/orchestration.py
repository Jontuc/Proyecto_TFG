"""Schemas for orchestration rules."""

from pydantic import BaseModel

from app.models.monitoring import OrchestrationCondition


class OrchestrationRuleBase(BaseModel):
    predecessor_process_id: int
    successor_process_id: int
    condition: OrchestrationCondition = OrchestrationCondition.SUCCESS_ONLY


class OrchestrationRuleCreate(OrchestrationRuleBase):
    pass


class OrchestrationRuleOut(OrchestrationRuleBase):
    id: int

    class Config:
        orm_mode = True
