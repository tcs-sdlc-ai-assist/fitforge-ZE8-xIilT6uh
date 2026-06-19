from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class StreakResponse(BaseModel):
    user_id: str
    current_streak: int
    longest_streak: int
    last_logged_date: Optional[datetime] = None
