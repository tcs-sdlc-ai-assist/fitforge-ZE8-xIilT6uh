from datetime import datetime
from typing import Any, Dict, Optional

from pydantic import BaseModel, ConfigDict


class CreateGoalRequest(BaseModel):
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[Dict[str, Any]] = None


class UpdateGoalRequest(BaseModel):
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[Dict[str, Any]] = None


class GoalResponse(BaseModel):
    id: str
    user_id: str
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
