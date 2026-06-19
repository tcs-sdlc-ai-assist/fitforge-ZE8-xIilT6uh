from typing import List

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user
from app.models.plan import Plan, PlanDay, PlanExercise
from app.models.user import User
from app.schemas.plan import (
    CreatePlanRequest,
    PlanDaySchema,
    PlanExerciseSchema,
    PlanResponse,
    UpdatePlanRequest,
)
from app.services import plan_service

router = APIRouter(prefix="/plans", tags=["plans"])


def _plan_exercise_to_schema(pe: PlanExercise) -> PlanExerciseSchema:
    """Convert a PlanExercise embedded model to its response schema."""
    return PlanExerciseSchema(
        exercise_id=str(pe.exercise_id),
        sets=pe.sets,
        reps=pe.reps,
        target_weight=pe.target_weight,
    )


def _plan_day_to_schema(day: PlanDay) -> PlanDaySchema:
    """Convert a PlanDay embedded model to its response schema."""
    return PlanDaySchema(
        name=day.name,
        exercises=[_plan_exercise_to_schema(ex) for ex in day.exercises],
    )


def _plan_to_response(plan: Plan) -> PlanResponse:
    """Convert a Beanie Plan document to a PlanResponse schema."""
    return PlanResponse(
        id=str(plan.id),
        owner_id=str(plan.owner_id),
        name=plan.name,
        days=[_plan_day_to_schema(d) for d in plan.days],
        is_template=plan.is_template,
        created_at=plan.created_at,
        updated_at=plan.updated_at,
    )


@router.get("/", response_model=List[PlanResponse])
async def list_plans(
    current_user: User = Depends(get_current_user),
) -> List[PlanResponse]:
    """Return all plans owned by the authenticated user."""
    plans = await plan_service.list_plans(user_id=str(current_user.id))
    return [_plan_to_response(p) for p in plans]


@router.post("/", response_model=PlanResponse, status_code=201)
async def create_plan(
    data: CreatePlanRequest,
    current_user: User = Depends(get_current_user),
) -> PlanResponse:
    """Create a new workout plan for the authenticated user."""
    plan = await plan_service.create_plan(data, user_id=str(current_user.id))
    return _plan_to_response(plan)


@router.get("/{plan_id}", response_model=PlanResponse)
async def get_plan(plan_id: str) -> PlanResponse:
    """Fetch a single plan by ID."""
    plan = await plan_service.get_plan(plan_id)
    return _plan_to_response(plan)


@router.put("/{plan_id}", response_model=PlanResponse)
async def update_plan(
    plan_id: str,
    data: UpdatePlanRequest,
    current_user: User = Depends(get_current_user),
) -> PlanResponse:
    """Update an existing plan after verifying ownership."""
    plan = await plan_service.update_plan(plan_id, data, user_id=str(current_user.id))
    return _plan_to_response(plan)


@router.post("/{plan_id}/duplicate", response_model=PlanResponse, status_code=201)
async def duplicate_plan(
    plan_id: str,
    current_user: User = Depends(get_current_user),
) -> PlanResponse:
    """Duplicate an existing plan under the authenticated user."""
    plan = await plan_service.duplicate_plan(plan_id, user_id=str(current_user.id))
    return _plan_to_response(plan)
