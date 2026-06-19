from datetime import datetime

from beanie import Document, Indexed, PydanticObjectId
from pydantic import Field


class ProgressPhoto(Document):
    user_id: Indexed(PydanticObjectId)
    date: datetime
    file_url: str
    encrypted: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "progress_photos"
