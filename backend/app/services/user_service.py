from datetime import datetime
from typing import Optional

from beanie import PydanticObjectId

from app.exceptions import NotFoundError
from app.models.user import User


async def get_user_by_id(user_id: str) -> User:
    """Fetch a user by their string ID, converting to PydanticObjectId."""
    try:
        oid = PydanticObjectId(user_id)
    except Exception:
        raise NotFoundError(detail="User not found")

    user = await User.get(oid)
    if user is None:
        raise NotFoundError(detail="User not found")

    return user


async def update_user_profile(
    user_id: str,
    display_name: Optional[str] = None,
    goal: Optional[dict] = None,
    targets: Optional[dict] = None,
) -> User:
    """Update the mutable profile fields for a user and persist changes."""
    user = await get_user_by_id(user_id)

    if display_name is not None:
        user.display_name = display_name
    if goal is not None:
        user.goal = goal
    if targets is not None:
        user.targets = targets

    user.updated_at = datetime.utcnow()
    await user.save()

    return user
