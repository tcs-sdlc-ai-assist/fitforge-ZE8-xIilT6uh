from typing import List

from fastapi import APIRouter, Depends

from app.middleware.auth import require_coach
from app.models.user import User
from app.schemas.coach import AdherenceResponse, AssignClientRequest, CoachClientResponse
from app.services import coach_service

router = APIRouter(prefix="/coach", tags=["coach"])


def _coach_client_to_response(cc) -> dict:
    """Convert a CoachClient document to a dict compatible with CoachClientResponse."""
    return {
        "id": str(cc.id),
        "coach_id": str(cc.coach_id),
        "client_id": str(cc.client_id),
        "status": cc.status,
        "created_at": cc.created_at,
    }


@router.get("/clients", response_model=List[CoachClientResponse])
async def list_clients(
    current_user: User = Depends(require_coach),
) -> List[CoachClientResponse]:
    """List all clients assigned to the authenticated coach."""
    clients = await coach_service.list_clients(str(current_user.id))
    return [CoachClientResponse(**_coach_client_to_response(c)) for c in clients]


@router.post("/clients", response_model=CoachClientResponse, status_code=201)
async def assign_client(
    data: AssignClientRequest,
    current_user: User = Depends(require_coach),
) -> CoachClientResponse:
    """Assign a new client to the authenticated coach by email."""
    cc = await coach_service.assign_client(str(current_user.id), data.client_email)
    return CoachClientResponse(**_coach_client_to_response(cc))


@router.get("/clients/{client_id}/adherence", response_model=AdherenceResponse)
async def get_client_adherence(
    client_id: str,
    current_user: User = Depends(require_coach),
) -> AdherenceResponse:
    """Get workout adherence metrics for a specific client."""
    return await coach_service.get_client_adherence(str(current_user.id), client_id)
