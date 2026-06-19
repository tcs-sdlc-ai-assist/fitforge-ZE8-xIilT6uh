from datetime import datetime

from pydantic import BaseModel


class PhotoUploadResponse(BaseModel):
    id: str
    file_url: str
    created_at: datetime
