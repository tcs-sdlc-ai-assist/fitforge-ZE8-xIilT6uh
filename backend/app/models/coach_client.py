from datetime import datetime

from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field


class CoachClient(Document):
    coach_id: Indexed(PydanticObjectId)
    client_id: Indexed(PydanticObjectId)
    status: str = Field(default="pending", pattern="^(pending|active|revoked)$")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "coach_clients"
