from datetime import datetime, timedelta
from typing import List

from beanie import PydanticObjectId

from app.exceptions import ConflictError, ConsentError, NotFoundError, ValidationError
from app.models.coach_client import CoachClient
from app.models.plan import Plan
from app.models.session import Session
from app.models.user import User
from app.schemas.coach import AdherenceResponse


async def list_clients(coach_id: str) -> List[CoachClient]:
    """Return all CoachClient documents where the given user is the coach."""
    try:
        oid = PydanticObjectId(coach_id)
    except Exception:
        raise NotFoundError(detail="Invalid coach ID")

    return await CoachClient.find(CoachClient.coach_id == oid).to_list()


async def assign_client(coach_id: str, client_email: str) -> CoachClient:
    """Assign a client to a coach by the client's email address."""
    try:
        coach_oid = PydanticObjectId(coach_id)
    except Exception:
        raise NotFoundError(detail="Invalid coach ID")

    client = await User.find_one(User.email == client_email)
    if client is None:
        raise NotFoundError(detail="Client with this email not found")

    existing = await CoachClient.find_one(
        CoachClient.coach_id == coach_oid,
        CoachClient.client_id == client.id,
    )
    if existing is not None:
        raise ConflictError(detail="This client is already assigned to the coach")

    now = datetime.utcnow()
    coach_client = CoachClient(
        coach_id=coach_oid,
        client_id=client.id,
        status="pending",
        created_at=now,
        updated_at=now,
    )
    await coach_client.insert()
    return coach_client


async def update_client_status(
    coach_client_id: str, status: str, user_id: str
) -> CoachClient:
    """Update the status of a coach-client relationship.

    Allowed transitions: pending -> active, active -> revoked.
    The requesting user must be either the coach or the client.
    """
    try:
        cc_oid = PydanticObjectId(coach_client_id)
    except Exception:
        raise NotFoundError(detail="Invalid coach-client ID")

    try:
        user_oid = PydanticObjectId(user_id)
    except Exception:
        raise NotFoundError(detail="Invalid user ID")

    coach_client = await CoachClient.get(cc_oid)
    if coach_client is None:
        raise NotFoundError(detail="Coach-client relationship not found")

    if coach_client.coach_id != user_oid and coach_client.client_id != user_oid:
        raise ConsentError(detail="You are not part of this coach-client relationship")

    valid_transitions = {
        "pending": "active",
        "active": "revoked",
    }
    expected_next = valid_transitions.get(coach_client.status)
    if expected_next is None or expected_next != status:
        raise ValidationError(
            detail=f"Cannot transition from '{coach_client.status}' to '{status}'"
        )

    coach_client.status = status
    coach_client.updated_at = datetime.utcnow()
    await coach_client.save()
    return coach_client


async def get_client_adherence(
    coach_id: str, client_id: str
) -> AdherenceResponse:
    """Calculate a client's workout adherence over the last 30 days."""
    try:
        coach_oid = PydanticObjectId(coach_id)
    except Exception:
        raise NotFoundError(detail="Invalid coach ID")

    try:
        client_oid = PydanticObjectId(client_id)
    except Exception:
        raise NotFoundError(detail="Invalid client ID")

    relationship = await CoachClient.find_one(
        CoachClient.coach_id == coach_oid,
        CoachClient.client_id == client_oid,
        CoachClient.status == "active",
    )
    if relationship is None:
        raise ConsentError(
            detail="No active coach-client relationship exists for this pair"
        )

    plans = await Plan.find(Plan.owner_id == client_oid).to_list()
    planned_sessions = sum(len(plan.days) for plan in plans)

    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    completed_sessions = await Session.find(
        Session.user_id == client_oid,
        Session.date >= thirty_days_ago,
    ).count()

    if planned_sessions > 0:
        adherence_pct = round(completed_sessions / planned_sessions * 100, 2)
    else:
        adherence_pct = 0.0

    return AdherenceResponse(
        client_id=str(client_oid),
        adherence_pct=adherence_pct,
        completed_sessions=completed_sessions,
        planned_sessions=planned_sessions,
    )
