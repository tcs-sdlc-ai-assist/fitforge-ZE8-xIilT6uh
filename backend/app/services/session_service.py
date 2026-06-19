from datetime import datetime
from typing import List

from beanie import PydanticObjectId

from app.exceptions import AuthorizationError, NotFoundError
from app.models.session import Session, SetLog
from app.schemas.session import CreateSessionRequest, SetLogSchema, UpdateSetsRequest


def _schema_to_set_log(schema: SetLogSchema) -> SetLog:
    """Convert a SetLogSchema to a SetLog embedded model."""
    return SetLog(
        exercise_id=PydanticObjectId(schema.exercise_id),
        weight=schema.weight,
        reps=schema.reps,
        rpe=schema.rpe,
        timestamp=datetime.utcnow(),
    )


def _compute_volume(set_logs: List[SetLog]) -> float:
    """Compute total volume as sum(weight * reps) across all set logs."""
    return sum(log.weight * log.reps for log in set_logs)


async def create_session(data: CreateSessionRequest, user_id: str) -> Session:
    """Create a new workout session."""
    set_logs = [_schema_to_set_log(s) for s in data.set_logs]
    volume = _compute_volume(set_logs)

    session = Session(
        user_id=PydanticObjectId(user_id),
        plan_day_ref=data.plan_day_ref,
        date=data.date,
        set_logs=set_logs,
        volume=volume,
    )
    await session.insert()
    return session


async def update_session_sets(
    session_id: str, data: UpdateSetsRequest, user_id: str
) -> Session:
    """Replace set logs on an existing session and recompute volume."""
    session = await Session.get(PydanticObjectId(session_id))
    if session is None:
        raise NotFoundError(detail="Session not found")

    if str(session.user_id) != user_id:
        raise AuthorizationError(detail="Not authorized to update this session")

    set_logs = [_schema_to_set_log(s) for s in data.set_logs]
    session.set_logs = set_logs
    session.volume = _compute_volume(set_logs)
    session.updated_at = datetime.utcnow()

    await session.save()
    return session


async def sync_offline_sessions(
    sessions_data: List[CreateSessionRequest], user_id: str
) -> List[Session]:
    """Bulk-create sessions from offline data."""
    uid = PydanticObjectId(user_id)
    sessions: List[Session] = []

    for data in sessions_data:
        set_logs = [_schema_to_set_log(s) for s in data.set_logs]
        volume = _compute_volume(set_logs)

        session = Session(
            user_id=uid,
            plan_day_ref=data.plan_day_ref,
            date=data.date,
            set_logs=set_logs,
            volume=volume,
        )
        sessions.append(session)

    if sessions:
        await Session.insert_many(sessions)

    return sessions
