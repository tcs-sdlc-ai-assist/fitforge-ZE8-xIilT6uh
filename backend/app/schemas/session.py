from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class SetLogSchema(BaseModel):
    exercise_id: str
    weight: float = Field(gt=0)
    reps: int = Field(gt=0)
    rpe: Optional[int] = Field(default=None, ge=1, le=10)


class CreateSessionRequest(BaseModel):
    plan_day_ref: Optional[str] = None
    date: datetime
    set_logs: List[SetLogSchema] = []


class UpdateSetsRequest(BaseModel):
    set_logs: List[SetLogSchema] = []


class SessionResponse(BaseModel):
    id: str
    user_id: str
    plan_day_ref: Optional[str] = None
    date: datetime
    set_logs: List[SetLogSchema] = []
    volume: float
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
