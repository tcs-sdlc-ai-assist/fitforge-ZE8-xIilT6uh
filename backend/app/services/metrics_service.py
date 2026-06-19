import json
import logging
from collections import defaultdict
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple

import redis.asyncio as aioredis
from beanie import PydanticObjectId

from app.core.config import get_settings
from app.models.body_metric import BodyMetric
from app.models.meal_log import MealLog
from app.models.session import Session
from app.schemas.progress import TrendPoint

logger = logging.getLogger(__name__)

_redis: Optional[aioredis.Redis] = None


async def _get_redis() -> aioredis.Redis:
    """Return a lazily-initialised async Redis client."""
    global _redis
    if _redis is None:
        settings = get_settings()
        _redis = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
    return _redis


def _get_date_range(range_str: str) -> Tuple[datetime, datetime]:
    """Return (start, end) datetimes for the given range label."""
    now = datetime.utcnow()
    if range_str == "week":
        start = now - timedelta(days=7)
    elif range_str == "year":
        start = now - timedelta(days=365)
    else:
        # default to month
        start = now - timedelta(days=30)
    return start, now


def _cache_key(user_id: str, metric: str, range_str: str) -> str:
    return f"progress:{user_id}:{metric}:{range_str}"


async def _get_cached(key: str) -> Optional[str]:
    """Try to read a cached value from Redis; return None on miss or error."""
    try:
        r = await _get_redis()
        return await r.get(key)
    except Exception:
        logger.warning("Redis cache read failed for key %s", key, exc_info=True)
        return None


async def _set_cached(key: str, value: str, ttl: int = 3600) -> None:
    """Write a value to Redis cache; silently ignore errors."""
    try:
        r = await _get_redis()
        await r.set(key, value, ex=ttl)
    except Exception:
        logger.warning("Redis cache write failed for key %s", key, exc_info=True)


def _serialize_trend_points(points: List[TrendPoint]) -> str:
    return json.dumps([{"date": p.date.isoformat(), "value": p.value} for p in points])


def _deserialize_trend_points(raw: str) -> List[TrendPoint]:
    items = json.loads(raw)
    return [TrendPoint(date=datetime.fromisoformat(i["date"]), value=i["value"]) for i in items]


# ---------------------------------------------------------------------------
# Strength trend
# ---------------------------------------------------------------------------

async def get_strength_trend(
    user_id: str, exercise_id: str, range: str = "month"
) -> List[TrendPoint]:
    """Compute estimated 1RM trend for a specific exercise using the Epley formula."""
    key = _cache_key(user_id, f"strength:{exercise_id}", range)
    cached = await _get_cached(key)
    if cached is not None:
        return _deserialize_trend_points(cached)

    start, end = _get_date_range(range)
    uid = PydanticObjectId(user_id)
    eid = PydanticObjectId(exercise_id)

    sessions = await Session.find(
        Session.user_id == uid,
        Session.date >= start,
        Session.date <= end,
    ).sort("+date").to_list()

    date_max_1rm: Dict[str, float] = {}
    date_dt: Dict[str, datetime] = {}

    for session in sessions:
        day_key = session.date.strftime("%Y-%m-%d")
        for s in session.set_logs:
            if s.exercise_id == eid and s.reps > 0:
                estimated_1rm = s.weight * (1 + s.reps / 30)
                if day_key not in date_max_1rm or estimated_1rm > date_max_1rm[day_key]:
                    date_max_1rm[day_key] = round(estimated_1rm, 2)
                    date_dt[day_key] = session.date

    points = [
        TrendPoint(date=date_dt[dk], value=date_max_1rm[dk])
        for dk in sorted(date_max_1rm.keys())
    ]

    await _set_cached(key, _serialize_trend_points(points))
    return points


# ---------------------------------------------------------------------------
# Volume trend
# ---------------------------------------------------------------------------

async def get_volume_trend(user_id: str, range: str = "month") -> List[TrendPoint]:
    """Sum training volume per session date."""
    key = _cache_key(user_id, "volume", range)
    cached = await _get_cached(key)
    if cached is not None:
        return _deserialize_trend_points(cached)

    start, end = _get_date_range(range)
    uid = PydanticObjectId(user_id)

    sessions = await Session.find(
        Session.user_id == uid,
        Session.date >= start,
        Session.date <= end,
    ).sort("+date").to_list()

    date_volume: Dict[str, float] = {}
    date_dt: Dict[str, datetime] = {}

    for session in sessions:
        day_key = session.date.strftime("%Y-%m-%d")
        date_volume[day_key] = date_volume.get(day_key, 0.0) + session.volume
        date_dt.setdefault(day_key, session.date)

    points = [
        TrendPoint(date=date_dt[dk], value=round(date_volume[dk], 2))
        for dk in sorted(date_volume.keys())
    ]

    await _set_cached(key, _serialize_trend_points(points))
    return points


# ---------------------------------------------------------------------------
# Macro trend
# ---------------------------------------------------------------------------

async def get_macro_trend(user_id: str, range: str = "month") -> Dict[str, List[TrendPoint]]:
    """Group macro nutrients by date from meal logs."""
    key = _cache_key(user_id, "macros", range)
    cached = await _get_cached(key)
    if cached is not None:
        data = json.loads(cached)
        return {
            k: [TrendPoint(date=datetime.fromisoformat(p["date"]), value=p["value"]) for p in v]
            for k, v in data.items()
        }

    start, end = _get_date_range(range)
    uid = PydanticObjectId(user_id)

    logs = await MealLog.find(
        MealLog.user_id == uid,
        MealLog.date >= start,
        MealLog.date <= end,
    ).sort("+date").to_list()

    grouped: Dict[str, Dict[str, float]] = defaultdict(lambda: {"protein": 0.0, "carbs": 0.0, "fat": 0.0, "kcal": 0.0})
    date_dt: Dict[str, datetime] = {}

    for log in logs:
        day_key = log.date.strftime("%Y-%m-%d")
        date_dt.setdefault(day_key, log.date)
        if log.macros:
            grouped[day_key]["protein"] += log.macros.get("protein", 0.0)
            grouped[day_key]["carbs"] += log.macros.get("carbs", 0.0)
            grouped[day_key]["fat"] += log.macros.get("fat", 0.0)
            grouped[day_key]["kcal"] += log.macros.get("kcal", 0.0)

    sorted_days = sorted(grouped.keys())

    result: Dict[str, List[TrendPoint]] = {
        "protein": [],
        "carbs": [],
        "fat": [],
        "kcal": [],
    }
    for dk in sorted_days:
        dt = date_dt[dk]
        for macro_key in ("protein", "carbs", "fat", "kcal"):
            result[macro_key].append(
                TrendPoint(date=dt, value=round(grouped[dk][macro_key], 2))
            )

    # Cache the result
    cache_payload = {
        k: [{"date": p.date.isoformat(), "value": p.value} for p in v]
        for k, v in result.items()
    }
    await _set_cached(key, json.dumps(cache_payload))
    return result


# ---------------------------------------------------------------------------
# Weight trend
# ---------------------------------------------------------------------------

async def get_weight_trend(user_id: str, range: str = "month") -> List[TrendPoint]:
    """Return body-weight measurements as a trend."""
    key = _cache_key(user_id, "weight", range)
    cached = await _get_cached(key)
    if cached is not None:
        return _deserialize_trend_points(cached)

    start, end = _get_date_range(range)
    uid = PydanticObjectId(user_id)

    metrics = await BodyMetric.find(
        BodyMetric.user_id == uid,
        BodyMetric.date >= start,
        BodyMetric.date <= end,
    ).sort("+date").to_list()

    points = [
        TrendPoint(date=m.date, value=m.weight)
        for m in metrics
        if m.weight is not None
    ]

    await _set_cached(key, _serialize_trend_points(points))
    return points
