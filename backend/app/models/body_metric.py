from datetime import datetime
from typing import Optional

import pymongo
from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field


class BodyMetric(Document):
    user_id: Indexed(PydanticObjectId)
    date: Indexed(datetime)
    weight: Optional[float] = None
    measurements: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "body_metrics"
        indexes = [
            [
                ("user_id", pymongo.ASCENDING),
                ("date", pymongo.ASCENDING),
            ],
        ]
