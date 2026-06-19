from typing import Optional

from pydantic import BaseModel, ConfigDict


class CreateExerciseRequest(BaseModel):
    name: str
    muscle_group: str
    equipment: Optional[str] = None


class ExerciseResponse(BaseModel):
    id: str
    name: str
    muscle_group: str
    equipment: Optional[str] = None
    is_custom: bool
    owner_id: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
