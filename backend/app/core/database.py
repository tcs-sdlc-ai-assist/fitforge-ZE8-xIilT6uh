from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

from app.core.config import get_settings

_client: AsyncIOMotorClient | None = None


async def init_db() -> None:
    """Initialise the Motor client and register all Beanie document models."""
    global _client

    settings = get_settings()
    _client = AsyncIOMotorClient(settings.MONGO_URI)

    # Extract the database name from the URI (last path segment) or fall back
    db_name = settings.MONGO_URI.rsplit("/", 1)[-1] or "fitforge"
    database = _client[db_name]

    # Import all document models so Beanie can register them.
    from app.models.user import User
    from app.models.session import Session
    from app.models.meal_log import MealLog
    from app.models.body_metric import BodyMetric
    from app.models.goal import Goal
    from app.models.streak import Streak
    from app.models.food import Food
    from app.models.progress_photo import ProgressPhoto

    await init_beanie(
        database=database,
        document_models=[
            User,
            Session,
            MealLog,
            BodyMetric,
            Goal,
            Streak,
            Food,
            ProgressPhoto,
        ],
    )


async def close_db() -> None:
    """Close the Motor client connection."""
    global _client
    if _client is not None:
        _client.close()
        _client = None
