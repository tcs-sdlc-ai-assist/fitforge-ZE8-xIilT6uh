from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId

from app.exceptions import InternalError
from app.external.photo_storage import get_photo_storage
from app.models.body_metric import BodyMetric
from app.models.progress_photo import ProgressPhoto
from app.schemas.body_metric import CreateBodyMetricRequest


async def create_body_metric(
    data: CreateBodyMetricRequest, user_id: str
) -> BodyMetric:
    """Create a new body metric entry."""
    body_metric = BodyMetric(
        user_id=PydanticObjectId(user_id),
        date=data.date,
        weight=data.weight,
        measurements=data.measurements,
    )
    await body_metric.insert()
    return body_metric


async def get_body_metrics(
    user_id: str,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
) -> List[BodyMetric]:
    """Find body metrics by user_id with optional date range filter."""
    query: dict = {"user_id": PydanticObjectId(user_id)}

    if start_date is not None or end_date is not None:
        date_filter: dict = {}
        if start_date is not None:
            date_filter["$gte"] = start_date
        if end_date is not None:
            date_filter["$lte"] = end_date
        query["date"] = date_filter

    metrics = await BodyMetric.find(query).to_list()
    return metrics


async def upload_progress_photo(
    user_id: str,
    file_data: bytes,
    filename: str,
    content_type: str,
) -> ProgressPhoto:
    """Upload a progress photo to S3 and create a ProgressPhoto document."""
    storage = get_photo_storage()

    key = f"progress_photos/{user_id}/{filename}"

    try:
        file_url = await storage.upload_photo(
            file_data=file_data,
            filename=key,
            content_type=content_type,
        )
    except Exception as exc:
        raise InternalError(detail="Failed to upload progress photo") from exc

    photo = ProgressPhoto(
        user_id=PydanticObjectId(user_id),
        date=datetime.utcnow(),
        file_url=file_url,
    )
    await photo.insert()
    return photo
