from typing import Optional

from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field


class Exercise(Document):
    name: Indexed(str)
    muscle_group: str
    equipment: Optional[str] = None
    is_custom: bool = Field(default=False)
    owner_id: Optional[PydanticObjectId] = None

    class Settings:
        name = "exercises"
