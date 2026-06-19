from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class PlanExerciseSchema(BaseModel):
    exercise_id: str
    sets: int
    reps: int
    target_weight: Optional[float] = None


class PlanDaySchema(BaseModel):
    name: str
    exercises: List[PlanExerciseSchema] = []


class CreatePlanRequest(BaseModel):
    name: str
    days: List[PlanDaySchema] = []


class UpdatePlanRequest(BaseModel):
    name: Optional[str] = None
    days: Optional[List[PlanDaySchema]] = None


class PlanResponse(BaseModel):
    id: str
    owner_id: str
    name: str
    days: List[PlanDaySchema] = []
    is_template: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
