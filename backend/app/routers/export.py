from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from app.middleware.auth import get_current_user
from app.models.user import User
from app.services import export_service

router = APIRouter(prefix="/export", tags=["export"])


@router.get("/", response_class=JSONResponse)
async def export_user_data(
    current_user: User = Depends(get_current_user),
) -> JSONResponse:
    """Export all data belonging to the authenticated user as a JSON bundle."""
    data = await export_service.export_user_data(str(current_user.id))
    return JSONResponse(content=data)


@router.delete("/delete", response_model=dict)
async def delete_user_data(
    current_user: User = Depends(get_current_user),
) -> dict:
    """Permanently delete all data belonging to the authenticated user."""
    await export_service.delete_user_data(str(current_user.id))
    return {"message": "Data deleted"}
