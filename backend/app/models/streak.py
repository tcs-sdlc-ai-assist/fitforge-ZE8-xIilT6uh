from datetime import datetime
from typing import List, Optional

from beanie import Document, Indexed, PydanticObjectId
from pydantic import BaseModel, Field


class Reminder(BaseModel):
    reminder_type: str
    time: str
    enabled: bool = Field(default=True)


class Streak(Document):
    user_id: Indexed(PydanticObjectId, unique=True)
    current_streak: int = Field(default=0)
    longest_streak: int = Field(default=0)
    last_logged_date: Optional[datetime] = None
    reminders: List[Reminder] = Field(default_factory=list)

    class Settings:
        name = "streaks"
