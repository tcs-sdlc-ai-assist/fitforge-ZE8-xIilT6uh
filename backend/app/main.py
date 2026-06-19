import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

import redis.asyncio as aioredis
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import close_db, init_db
from app.exceptions import register_exception_handlers
from app.middleware.rate_limit import RateLimitMiddleware
from app.routers import (
    auth,
    body_metrics,
    coach,
    exercises,
    export,
    foods,
    goals,
    health,
    meals,
    photos,
    plans,
    progress,
    sessions,
    streaks,
)

logger = logging.getLogger(__name__)

settings = get_settings()

# Redis client created at module level (connection is lazy).
_redis_client: aioredis.Redis = aioredis.from_url(
    settings.REDIS_URL, decode_responses=True
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan: initialise and tear down shared resources."""
    logger.info("Starting up FitForge API …")
    await init_db()
    yield
    logger.info("Shutting down FitForge API …")
    await close_db()
    await _redis_client.aclose()


app = FastAPI(
    title="FitForge API",
    version="1.0.0",
    description="Fitness and nutrition tracking API",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------
origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Exception handlers
# ---------------------------------------------------------------------------
register_exception_handlers(app)

# ---------------------------------------------------------------------------
# Rate-limiting middleware
# ---------------------------------------------------------------------------
app.add_middleware(RateLimitMiddleware, redis=_redis_client)

# ---------------------------------------------------------------------------
# Routers – all under /api/v1
# ---------------------------------------------------------------------------
app.include_router(auth.router, prefix="/api/v1")
app.include_router(exercises.router, prefix="/api/v1")
app.include_router(plans.router, prefix="/api/v1")
app.include_router(sessions.router, prefix="/api/v1")
app.include_router(meals.router, prefix="/api/v1")
app.include_router(foods.router, prefix="/api/v1")
app.include_router(body_metrics.router, prefix="/api/v1")
app.include_router(photos.router, prefix="/api/v1")
app.include_router(goals.router, prefix="/api/v1")
app.include_router(streaks.router, prefix="/api/v1")
app.include_router(progress.router, prefix="/api/v1")
app.include_router(coach.router, prefix="/api/v1")
app.include_router(export.router, prefix="/api/v1")
app.include_router(health.router, prefix="/api/v1")


# ---------------------------------------------------------------------------
# Root endpoint
# ---------------------------------------------------------------------------
@app.get("/")
async def root() -> dict:
    """Root health-check / welcome endpoint."""
    return {"message": "FitForge API", "version": "1.0.0", "docs": "/docs"}
