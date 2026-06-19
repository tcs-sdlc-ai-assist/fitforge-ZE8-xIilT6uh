from datetime import datetime
from typing import List, Optional

from beanie import Document, Indexed, PydanticObjectId
from pydantic import BaseModel, Field


class PlanExercise(BaseModel):
    exercise_id: PydanticObjectId
    sets: int
    reps: int
    target_weight: Optional[float] = None


class PlanDay(BaseModel):
    name: str
    exercises: List[PlanExercise] = []


class Plan(Document):
    owner_id: Indexed(PydanticObjectId)
    name: str
    days: List[PlanDay] = []
    is_template: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "plans"
