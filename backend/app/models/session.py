from datetime import datetime
from typing import List, Optional

import pymongo
from beanie import Document, Indexed, PydanticObjectId
from pydantic import BaseModel, Field


class SetLog(BaseModel):
    exercise_id: PydanticObjectId
    weight: float
    reps: int
    rpe: Optional[int] = None
    timestamp: Optional[datetime] = None


class Session(Document):
    user_id: Indexed(PydanticObjectId)
    plan_day_ref: Optional[str] = None
    date: Indexed(datetime)
    set_logs: List[SetLog] = []
    volume: float = Field(default=0.0)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "sessions"
        indexes = [
            [
                ("user_id", pymongo.ASCENDING),
                ("date", pymongo.ASCENDING),
            ],
        ]
