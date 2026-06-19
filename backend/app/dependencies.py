from typing import Annotated, AsyncGenerator

from fastapi import Depends
from redis.asyncio import Redis

from app.core.config import Settings, get_settings
from app.models.user import User
from app.middleware.auth import get_current_user, require_coach

# ---------------------------------------------------------------------------
# Settings dependency (re-export from config)
# ---------------------------------------------------------------------------

SettingsDep = Annotated[Settings, Depends(get_settings)]


# ---------------------------------------------------------------------------
# Redis dependency
# ---------------------------------------------------------------------------

_redis_client: Redis | None = None


async def get_redis() -> AsyncGenerator[Redis, None]:
    """Yield a shared ``redis.asyncio`` client.

    The client is lazily created on first call and reused for the lifetime of
    the process.  The generator form lets FastAPI manage the dependency
    lifecycle, but we intentionally do **not** close the shared client on each
    request — it is a long-lived connection pool.
    """
    global _redis_client

    if _redis_client is None:
        settings = get_settings()
        _redis_client = Redis.from_url(settings.REDIS_URL, decode_responses=True)

    yield _redis_client


RedisDep = Annotated[Redis, Depends(get_redis)]


# ---------------------------------------------------------------------------
# Auth dependency aliases
# ---------------------------------------------------------------------------

CurrentUser = Annotated[User, Depends(get_current_user)]
CoachUser = Annotated[User, Depends(require_coach)]
