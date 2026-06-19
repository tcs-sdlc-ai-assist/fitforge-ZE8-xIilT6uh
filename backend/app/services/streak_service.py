from datetime import datetime, timedelta

from beanie import PydanticObjectId

from app.models.streak import Streak


async def get_streak(user_id: str) -> Streak:
    """Return the streak for a user, creating a default one if none exists."""
    streak = await Streak.find_one(Streak.user_id == PydanticObjectId(user_id))
    if streak is None:
        streak = Streak(
            user_id=PydanticObjectId(user_id),
            current_streak=0,
            longest_streak=0,
            last_logged_date=None,
        )
        await streak.insert()
    return streak


async def increment_streak(user_id: str) -> Streak:
    """Increment the user's streak based on today's date vs last logged date."""
    streak = await get_streak(user_id)
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

    if streak.last_logged_date is not None:
        last_date = streak.last_logged_date.replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        gap = (today - last_date).days

        if gap == 0:
            # Already logged today – no change
            return streak
        elif gap == 1:
            # Consecutive day – increment
            streak.current_streak += 1
        else:
            # Gap > 1 day – reset
            streak.current_streak = 1
    else:
        # First ever log
        streak.current_streak = 1

    if streak.current_streak > streak.longest_streak:
        streak.longest_streak = streak.current_streak

    streak.last_logged_date = today
    await streak.save()
    return streak
