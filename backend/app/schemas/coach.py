from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AssignClientRequest(BaseModel):
    client_email: str


class CoachClientResponse(BaseModel):
    id: str
    coach_id: str
    client_id: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdherenceResponse(BaseModel):
    client_id: str
    adherence_pct: float
    completed_sessions: int
    planned_sessions: int
