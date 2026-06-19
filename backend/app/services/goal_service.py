from datetime import datetime

from beanie import PydanticObjectId

from app.exceptions import NotFoundError
from app.models.goal import Goal
from app.schemas.goal import CreateGoalRequest, UpdateGoalRequest


async def get_goal(user_id: str) -> Goal:
    """Retrieve a goal by user_id. Raises NotFoundError if not found."""
    goal = await Goal.find_one(Goal.user_id == PydanticObjectId(user_id))
    if goal is None:
        raise NotFoundError(detail="Goal not found")
    return goal


async def create_goal(data: CreateGoalRequest, user_id: str) -> Goal:
    """Upsert a goal: update if one exists for the user, otherwise create."""
    existing = await Goal.find_one(Goal.user_id == PydanticObjectId(user_id))
    if existing is not None:
        if data.target_weight is not None:
            existing.target_weight = data.target_weight
        if data.calorie_target is not None:
            existing.calorie_target = data.calorie_target
        if data.macro_targets is not None:
            existing.macro_targets = data.macro_targets
        existing.updated_at = datetime.utcnow()
        await existing.save()
        return existing

    goal = Goal(
        user_id=PydanticObjectId(user_id),
        target_weight=data.target_weight,
        calorie_target=data.calorie_target,
        macro_targets=data.macro_targets,
    )
    await goal.insert()
    return goal


async def update_goal(goal_id: str, data: UpdateGoalRequest, user_id: str) -> Goal:
    """Update an existing goal. Verifies ownership before updating."""
    goal = await Goal.get(PydanticObjectId(goal_id))
    if goal is None:
        raise NotFoundError(detail="Goal not found")
    if str(goal.user_id) != user_id:
        raise NotFoundError(detail="Goal not found")

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(goal, field, value)

    if update_data:
        goal.updated_at = datetime.utcnow()

    await goal.save()
    return goal
