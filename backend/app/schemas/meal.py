from datetime import datetime
from typing import Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field


class MealItemSchema(BaseModel):
    food_id: str
    qty: float = Field(gt=0)


class CreateMealRequest(BaseModel):
    date: datetime
    items: List[MealItemSchema] = []


class UpdateMealItemsRequest(BaseModel):
    items: List[MealItemSchema] = []


class MealResponse(BaseModel):
    id: str
    user_id: str
    date: datetime
    items: List[MealItemSchema] = []
    macros: Optional[Dict[str, float]] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
