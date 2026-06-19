from typing import Optional

from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field


class Food(Document):
    name: Indexed(str)
    kcal: float
    protein: float
    carbs: float
    fat: float
    serving: str
    is_custom: bool = Field(default=False)
    owner_id: Optional[PydanticObjectId] = None

    class Settings:
        name = "foods"
