from fastapi import APIRouter, Depends, Query

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.progress import (
    MacroTrendResponse,
    StrengthTrendResponse,
    VolumeTrendResponse,
    WeightTrendResponse,
)
from app.services import metrics_service

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/strength", response_model=StrengthTrendResponse)
async def get_strength_trend(
    exercise_id: str = Query(..., description="ID of the exercise to track"),
    range: str = Query("month", description="Time range: week, month, or year"),
    current_user: User = Depends(get_current_user),
) -> StrengthTrendResponse:
    """Return estimated 1RM trend for a specific exercise."""
    points = await metrics_service.get_strength_trend(
        user_id=str(current_user.id),
        exercise_id=exercise_id,
        range=range,
    )
    return StrengthTrendResponse(exercise_id=exercise_id, points=points)


@router.get("/volume", response_model=VolumeTrendResponse)
async def get_volume_trend(
    range: str = Query("month", description="Time range: week, month, or year"),
    current_user: User = Depends(get_current_user),
) -> VolumeTrendResponse:
    """Return total training volume trend."""
    points = await metrics_service.get_volume_trend(
        user_id=str(current_user.id),
        range=range,
    )
    return VolumeTrendResponse(points=points)


@router.get("/macros", response_model=MacroTrendResponse)
async def get_macro_trend(
    range: str = Query("month", description="Time range: week, month, or year"),
    current_user: User = Depends(get_current_user),
) -> MacroTrendResponse:
    """Return macro nutrient trends grouped by date."""
    data = await metrics_service.get_macro_trend(
        user_id=str(current_user.id),
        range=range,
    )
    return MacroTrendResponse(
        protein=data.get("protein", []),
        carbs=data.get("carbs", []),
        fat=data.get("fat", []),
        kcal=data.get("kcal", []),
    )


@router.get("/weight", response_model=WeightTrendResponse)
async def get_weight_trend(
    range: str = Query("month", description="Time range: week, month, or year"),
    current_user: User = Depends(get_current_user),
) -> WeightTrendResponse:
    """Return body-weight measurement trend."""
    points = await metrics_service.get_weight_trend(
        user_id=str(current_user.id),
        range=range,
    )
    return WeightTrendResponse(points=points)
