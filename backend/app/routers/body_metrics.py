from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.body_metric import (
    BodyMetricResponse,
    CreateBodyMetricRequest,
)
from app.services import body_metric_service

router = APIRouter(prefix="/bodymetrics", tags=["body_metrics"])


def _metric_to_response(metric) -> BodyMetricResponse:
    """Convert a BodyMetric document to a BodyMetricResponse schema."""
    return BodyMetricResponse(
        id=str(metric.id),
        user_id=str(metric.user_id),
        date=metric.date,
        weight=metric.weight,
        measurements=metric.measurements,
        created_at=metric.created_at,
    )


@router.post("/", response_model=BodyMetricResponse, status_code=201)
async def create_body_metric(
    data: CreateBodyMetricRequest,
    current_user: User = Depends(get_current_user),
) -> BodyMetricResponse:
    """Create a new body metric entry."""
    metric = await body_metric_service.create_body_metric(
        data, str(current_user.id)
    )
    return _metric_to_response(metric)


@router.get("/", response_model=List[BodyMetricResponse])
async def get_body_metrics(
    current_user: User = Depends(get_current_user),
    start_date: Optional[str] = Query(
        default=None, description="Start date filter (ISO format)"
    ),
    end_date: Optional[str] = Query(
        default=None, description="End date filter (ISO format)"
    ),
) -> List[BodyMetricResponse]:
    """List body metrics for the authenticated user with optional date range."""
    parsed_start: Optional[datetime] = None
    parsed_end: Optional[datetime] = None

    if start_date is not None:
        parsed_start = datetime.fromisoformat(start_date)
    if end_date is not None:
        parsed_end = datetime.fromisoformat(end_date)

    metrics = await body_metric_service.get_body_metrics(
        str(current_user.id), parsed_start, parsed_end
    )
    return [_metric_to_response(m) for m in metrics]
