from typing import List, Optional

from beanie import PydanticObjectId

from app.exceptions import NotFoundError
from app.models.exercise import Exercise
from app.schemas.exercise import CreateExerciseRequest


async def list_exercises(
    muscle_group: Optional[str] = None,
    user_id: Optional[str] = None,
) -> List[Exercise]:
    """Return public exercises and, when *user_id* is given, that user's custom ones."""
    if user_id is not None:
        owner_oid = PydanticObjectId(user_id)
        base_filter = {
            "$or": [
                {"is_custom": False},
                {"is_custom": True, "owner_id": owner_oid},
            ]
        }
    else:
        base_filter = {"is_custom": False}

    if muscle_group is not None:
        base_filter["muscle_group"] = muscle_group

    return await Exercise.find(base_filter).to_list()


async def create_exercise(data: CreateExerciseRequest, user_id: str) -> Exercise:
    """Create a custom exercise owned by *user_id*."""
    exercise = Exercise(
        name=data.name,
        muscle_group=data.muscle_group,
        equipment=data.equipment,
        is_custom=True,
        owner_id=PydanticObjectId(user_id),
    )
    await exercise.insert()
    return exercise


async def get_exercise(exercise_id: str) -> Exercise:
    """Fetch a single exercise by its string ID."""
    try:
        oid = PydanticObjectId(exercise_id)
    except Exception:
        raise NotFoundError(detail="Exercise not found")

    exercise = await Exercise.get(oid)
    if exercise is None:
        raise NotFoundError(detail="Exercise not found")

    return exercise
