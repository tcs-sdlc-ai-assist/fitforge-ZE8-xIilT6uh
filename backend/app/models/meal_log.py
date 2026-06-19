from datetime import datetime
from typing import List, Optional

import pymongo
from beanie import Document, Indexed, PydanticObjectId
from pydantic import BaseModel, Field


class MealItem(BaseModel):
    food_id: PydanticObjectId
    qty: float


class MealLog(Document):
    user_id: Indexed(PydanticObjectId)
    date: Indexed(datetime)
    items: List[MealItem] = []
    macros: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "meal_logs"
        indexes = [
            [
                ("user_id", pymongo.ASCENDING),
                ("date", pymongo.ASCENDING),
            ],
        ]
