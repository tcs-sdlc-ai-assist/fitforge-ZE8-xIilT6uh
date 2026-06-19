from datetime import datetime
from typing import List

from beanie import PydanticObjectId

from app.exceptions import AuthorizationError, NotFoundError
from app.models.plan import Plan, PlanDay, PlanExercise
from app.schemas.plan import CreatePlanRequest, PlanDaySchema, UpdatePlanRequest


def _convert_day_schema(day: PlanDaySchema) -> PlanDay:
    """Convert a PlanDaySchema (request DTO) into a PlanDay embedded model."""
    return PlanDay(
        name=day.name,
        exercises=[
            PlanExercise(
                exercise_id=PydanticObjectId(ex.exercise_id),
                sets=ex.sets,
                reps=ex.reps,
                target_weight=ex.target_weight,
            )
            for ex in day.exercises
        ],
    )


async def list_plans(user_id: str) -> List[Plan]:
    """Return all plans owned by *user_id*."""
    owner_oid = PydanticObjectId(user_id)
    return await Plan.find(Plan.owner_id == owner_oid).to_list()


async def create_plan(data: CreatePlanRequest, user_id: str) -> Plan:
    """Create a new workout plan for *user_id*."""
    now = datetime.utcnow()
    plan = Plan(
        owner_id=PydanticObjectId(user_id),
        name=data.name,
        days=[_convert_day_schema(d) for d in data.days],
        created_at=now,
        updated_at=now,
    )
    await plan.insert()
    return plan


async def get_plan(plan_id: str) -> Plan:
    """Fetch a single plan by its string ID."""
    try:
        oid = PydanticObjectId(plan_id)
    except Exception:
        raise NotFoundError(detail="Plan not found")

    plan = await Plan.get(oid)
    if plan is None:
        raise NotFoundError(detail="Plan not found")

    return plan


async def update_plan(plan_id: str, data: UpdatePlanRequest, user_id: str) -> Plan:
    """Update an existing plan after verifying ownership."""
    plan = await get_plan(plan_id)

    if str(plan.owner_id) != user_id:
        raise AuthorizationError(detail="You do not own this plan")

    if data.name is not None:
        plan.name = data.name

    if data.days is not None:
        plan.days = [_convert_day_schema(d) for d in data.days]

    plan.updated_at = datetime.utcnow()
    await plan.save()
    return plan


async def duplicate_plan(plan_id: str, user_id: str) -> Plan:
    """Duplicate an existing plan under a new owner."""
    original = await get_plan(plan_id)

    now = datetime.utcnow()
    new_plan = Plan(
        owner_id=PydanticObjectId(user_id),
        name=f"{original.name} (Copy)",
        days=original.days,
        created_at=now,
        updated_at=now,
    )
    await new_plan.insert()
    return new_plan
