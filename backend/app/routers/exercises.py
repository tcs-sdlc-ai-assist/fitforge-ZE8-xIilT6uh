from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.middleware.auth import get_current_user
from app.models.exercise import Exercise
from app.models.user import User
from app.schemas.exercise import CreateExerciseRequest, ExerciseResponse
from app.services import exercise_service

router = APIRouter(prefix="/exercises", tags=["exercises"])


def _exercise_to_response(exercise: Exercise) -> ExerciseResponse:
    """Convert a Beanie Exercise document to an ExerciseResponse schema."""
    return ExerciseResponse(
        id=str(exercise.id),
        name=exercise.name,
        muscle_group=exercise.muscle_group,
        equipment=exercise.equipment,
        is_custom=exercise.is_custom,
        owner_id=str(exercise.owner_id) if exercise.owner_id else None,
    )


@router.get("/", response_model=List[ExerciseResponse])
async def list_exercises(
    muscle_group: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_user),
) -> List[ExerciseResponse]:
    """Return exercises visible to the authenticated user, optionally filtered by muscle group."""
    exercises = await exercise_service.list_exercises(
        muscle_group=muscle_group,
        user_id=str(current_user.id),
    )
    return [_exercise_to_response(ex) for ex in exercises]


@router.post("/", response_model=ExerciseResponse, status_code=201)
async def create_exercise(
    data: CreateExerciseRequest,
    current_user: User = Depends(get_current_user),
) -> ExerciseResponse:
    """Create a custom exercise for the authenticated user."""
    exercise = await exercise_service.create_exercise(data, user_id=str(current_user.id))
    return _exercise_to_response(exercise)


@router.get("/{exercise_id}", response_model=ExerciseResponse)
async def get_exercise(exercise_id: str) -> ExerciseResponse:
    """Fetch a single exercise by ID."""
    exercise = await exercise_service.get_exercise(exercise_id)
    return _exercise_to_response(exercise)
