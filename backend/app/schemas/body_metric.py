from datetime import datetime
from typing import Any, Dict, Optional

from pydantic import BaseModel, ConfigDict


class CreateBodyMetricRequest(BaseModel):
    date: datetime
    weight: Optional[float] = None
    measurements: Optional[Dict[str, Any]] = None


class BodyMetricResponse(BaseModel):
    id: str
    user_id: str
    date: datetime
    weight: Optional[float] = None
    measurements: Optional[Dict[str, Any]] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
