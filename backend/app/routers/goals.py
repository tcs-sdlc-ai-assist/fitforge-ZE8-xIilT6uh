from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.goal import CreateGoalRequest, GoalResponse, UpdateGoalRequest
from app.services import goal_service

router = APIRouter(prefix="/goals", tags=["goals"])


def _goal_to_response(goal) -> dict:
    """Convert a Goal document to a dict compatible with GoalResponse."""
    return {
        "id": str(goal.id),
        "user_id": str(goal.user_id),
        "target_weight": goal.target_weight,
        "calorie_target": goal.calorie_target,
        "macro_targets": goal.macro_targets,
        "created_at": goal.created_at,
        "updated_at": goal.updated_at,
    }


@router.post("/", response_model=GoalResponse, status_code=201)
async def create_goal(
    data: CreateGoalRequest,
    current_user: User = Depends(get_current_user),
) -> GoalResponse:
    """Create or upsert a goal for the authenticated user."""
    goal = await goal_service.create_goal(data, str(current_user.id))
    return GoalResponse(**_goal_to_response(goal))


@router.patch("/{goal_id}", response_model=GoalResponse)
async def update_goal(
    goal_id: str,
    data: UpdateGoalRequest,
    current_user: User = Depends(get_current_user),
) -> GoalResponse:
    """Update an existing goal. Ownership is verified in the service layer."""
    goal = await goal_service.update_goal(goal_id, data, str(current_user.id))
    return GoalResponse(**_goal_to_response(goal))


@router.get("/{user_id}", response_model=GoalResponse)
async def get_goal(
    user_id: str,
    current_user: User = Depends(get_current_user),
) -> GoalResponse:
    """Retrieve a goal by user ID."""
    goal = await goal_service.get_goal(user_id)
    return GoalResponse(**_goal_to_response(goal))
