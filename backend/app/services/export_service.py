from typing import Any, Dict

from beanie import PydanticObjectId
from beanie.operators import Or

from app.exceptions import NotFoundError
from app.models.body_metric import BodyMetric
from app.models.coach_client import CoachClient
from app.models.exercise import Exercise
from app.models.goal import Goal
from app.models.meal_log import MealLog
from app.models.plan import Plan
from app.models.progress_photo import ProgressPhoto
from app.models.session import Session
from app.models.streak import Streak
from app.models.user import User


async def export_user_data(user_id: str) -> Dict[str, Any]:
    """Export all data belonging to a user across every collection.

    Returns a JSON-serializable dict keyed by collection name.
    """
    try:
        oid = PydanticObjectId(user_id)
    except Exception:
        raise NotFoundError(detail="Invalid user ID")

    user = await User.get(oid)
    if user is None:
        raise NotFoundError(detail="User not found")

    sessions = await Session.find(Session.user_id == oid).to_list()
    meal_logs = await MealLog.find(MealLog.user_id == oid).to_list()
    body_metrics = await BodyMetric.find(BodyMetric.user_id == oid).to_list()
    progress_photos = await ProgressPhoto.find(ProgressPhoto.user_id == oid).to_list()
    goals = await Goal.find(Goal.user_id == oid).to_list()
    streaks = await Streak.find(Streak.user_id == oid).to_list()
    plans = await Plan.find(Plan.owner_id == oid).to_list()
    exercises = await Exercise.find(
        Exercise.owner_id == oid, Exercise.is_custom == True  # noqa: E712
    ).to_list()

    def _dump_list(docs: list) -> list:
        return [doc.model_dump(mode="json") for doc in docs]

    return {
        "user": user.model_dump(mode="json"),
        "sessions": _dump_list(sessions),
        "meal_logs": _dump_list(meal_logs),
        "body_metrics": _dump_list(body_metrics),
        "progress_photos": _dump_list(progress_photos),
        "goals": _dump_list(goals),
        "streaks": _dump_list(streaks),
        "plans": _dump_list(plans),
        "exercises": _dump_list(exercises),
    }


async def delete_user_data(user_id: str) -> None:
    """Permanently delete all data belonging to a user across every collection."""
    try:
        oid = PydanticObjectId(user_id)
    except Exception:
        raise NotFoundError(detail="Invalid user ID")

    await Session.find(Session.user_id == oid).delete()
    await MealLog.find(MealLog.user_id == oid).delete()
    await BodyMetric.find(BodyMetric.user_id == oid).delete()
    await ProgressPhoto.find(ProgressPhoto.user_id == oid).delete()
    await Goal.find(Goal.user_id == oid).delete()
    await Streak.find(Streak.user_id == oid).delete()
    await Plan.find(Plan.owner_id == oid).delete()
    await Exercise.find(
        Exercise.owner_id == oid, Exercise.is_custom == True  # noqa: E712
    ).delete()
    await CoachClient.find(
        Or(CoachClient.coach_id == oid, CoachClient.client_id == oid)
    ).delete()
    await User.find(User.id == oid).delete()
