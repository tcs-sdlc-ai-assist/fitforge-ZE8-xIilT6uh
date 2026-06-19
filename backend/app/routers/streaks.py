from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.streak import StreakResponse
from app.services import streak_service

router = APIRouter(prefix="/streaks", tags=["streaks"])


def _streak_to_response(streak) -> dict:
    """Convert a Streak document to a dict compatible with StreakResponse."""
    return {
        "user_id": str(streak.user_id),
        "current_streak": streak.current_streak,
        "longest_streak": streak.longest_streak,
        "last_logged_date": streak.last_logged_date,
    }


@router.get("/{user_id}", response_model=StreakResponse)
async def get_streak(
    user_id: str,
    current_user: User = Depends(get_current_user),
) -> StreakResponse:
    """Retrieve the streak for a given user."""
    streak = await streak_service.get_streak(user_id)
    return StreakResponse(**_streak_to_response(streak))


@router.post("/{user_id}/increment", response_model=StreakResponse)
async def increment_streak(
    user_id: str,
    current_user: User = Depends(get_current_user),
) -> StreakResponse:
    """Increment the streak for a given user."""
    streak = await streak_service.increment_streak(user_id)
    return StreakResponse(**_streak_to_response(streak))
