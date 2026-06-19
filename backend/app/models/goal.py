from datetime import datetime
from typing import Optional

from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field


class Goal(Document):
    user_id: Indexed(PydanticObjectId, unique=True)
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "goals"
