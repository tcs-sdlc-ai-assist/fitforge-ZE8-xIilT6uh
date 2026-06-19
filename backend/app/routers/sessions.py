from typing import List

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.session import (
    CreateSessionRequest,
    SessionResponse,
    UpdateSetsRequest,
)
from app.services import session_service

router = APIRouter(prefix="/sessions", tags=["sessions"])


def _session_to_response(session) -> SessionResponse:
    """Convert a Session document to a SessionResponse schema."""
    return SessionResponse(
        id=str(session.id),
        user_id=str(session.user_id),
        plan_day_ref=session.plan_day_ref,
        date=session.date,
        set_logs=[
            {
                "exercise_id": str(log.exercise_id),
                "weight": log.weight,
                "reps": log.reps,
                "rpe": log.rpe,
            }
            for log in session.set_logs
        ],
        volume=session.volume,
        created_at=session.created_at,
    )


@router.post("/", response_model=SessionResponse, status_code=201)
async def create_session(
    data: CreateSessionRequest,
    current_user: User = Depends(get_current_user),
) -> SessionResponse:
    """Create a new workout session."""
    session = await session_service.create_session(data, str(current_user.id))
    return _session_to_response(session)


@router.patch("/{session_id}/sets", response_model=SessionResponse)
async def update_session_sets(
    session_id: str,
    data: UpdateSetsRequest,
    current_user: User = Depends(get_current_user),
) -> SessionResponse:
    """Update set logs on an existing session."""
    session = await session_service.update_session_sets(
        session_id, data, str(current_user.id)
    )
    return _session_to_response(session)


@router.post("/sync", response_model=List[SessionResponse])
async def sync_offline_sessions(
    sessions_data: List[CreateSessionRequest],
    current_user: User = Depends(get_current_user),
) -> List[SessionResponse]:
    """Bulk-create sessions from offline data."""
    sessions = await session_service.sync_offline_sessions(
        sessions_data, str(current_user.id)
    )
    return [_session_to_response(s) for s in sessions]
