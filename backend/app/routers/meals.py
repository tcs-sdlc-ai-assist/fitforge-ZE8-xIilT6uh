from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.meal import (
    CreateMealRequest,
    MealResponse,
    UpdateMealItemsRequest,
)
from app.services import meal_service

router = APIRouter(prefix="/meals", tags=["meals"])


def _meal_to_response(meal) -> MealResponse:
    """Convert a MealLog document to a MealResponse schema."""
    return MealResponse(
        id=str(meal.id),
        user_id=str(meal.user_id),
        date=meal.date,
        items=[
            {"food_id": str(item.food_id), "qty": item.qty}
            for item in meal.items
        ],
        macros=meal.macros,
        created_at=meal.created_at,
    )


@router.post("/", response_model=MealResponse, status_code=201)
async def create_meal(
    data: CreateMealRequest,
    current_user: User = Depends(get_current_user),
) -> MealResponse:
    """Create a new meal log."""
    meal = await meal_service.create_meal(data, str(current_user.id))
    return _meal_to_response(meal)


@router.patch("/{meal_id}/items", response_model=MealResponse)
async def update_meal_items(
    meal_id: str,
    data: UpdateMealItemsRequest,
    current_user: User = Depends(get_current_user),
) -> MealResponse:
    """Replace items on an existing meal."""
    meal = await meal_service.update_meal_items(
        meal_id, data, str(current_user.id)
    )
    return _meal_to_response(meal)


@router.get("/", response_model=List[MealResponse])
async def get_meals(
    current_user: User = Depends(get_current_user),
    date: Optional[str] = Query(default=None, description="Filter by date (ISO format)"),
) -> List[MealResponse]:
    """List meals for the authenticated user, optionally filtered by date."""
    parsed_date: Optional[datetime] = None
    if date is not None:
        parsed_date = datetime.fromisoformat(date)

    meals = await meal_service.get_meals(str(current_user.id), parsed_date)
    return [_meal_to_response(m) for m in meals]
