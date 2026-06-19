import logging

import redis.asyncio as aioredis
from fastapi import APIRouter
from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import get_settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/health", tags=["health"])


@router.get("/liveness")
async def liveness() -> dict:
    """Simple liveness probe — always returns alive."""
    return {"status": "alive"}


@router.get("/readiness")
async def readiness() -> dict:
    """Readiness probe — checks MongoDB and Redis connectivity."""
    settings = get_settings()
    mongo_ok = False
    redis_ok = False

    # Check MongoDB
    try:
        client: AsyncIOMotorClient = AsyncIOMotorClient(
            settings.MONGO_URI, serverSelectionTimeoutMS=2000
        )
        await client.admin.command("ping")
        client.close()
        mongo_ok = True
    except Exception:
        logger.warning("MongoDB readiness check failed", exc_info=True)

    # Check Redis
    try:
        r = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
        await r.ping()
        await r.aclose()
        redis_ok = True
    except Exception:
        logger.warning("Redis readiness check failed", exc_info=True)

    return {"status": "ready", "mongo": mongo_ok, "redis": redis_ok}
