from fastapi import APIRouter, Depends, UploadFile

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.photo import PhotoUploadResponse
from app.services import body_metric_service

router = APIRouter(prefix="/photos", tags=["photos"])


@router.post("/", response_model=PhotoUploadResponse, status_code=201)
async def upload_progress_photo(
    file: UploadFile,
    current_user: User = Depends(get_current_user),
) -> PhotoUploadResponse:
    """Upload a progress photo for the authenticated user."""
    file_data = await file.read()
    filename = file.filename or "upload.jpg"
    content_type = file.content_type or "image/jpeg"

    photo = await body_metric_service.upload_progress_photo(
        user_id=str(current_user.id),
        file_data=file_data,
        filename=filename,
        content_type=content_type,
    )

    return PhotoUploadResponse(
        id=str(photo.id),
        file_url=photo.file_url,
        created_at=photo.created_at,
    )
