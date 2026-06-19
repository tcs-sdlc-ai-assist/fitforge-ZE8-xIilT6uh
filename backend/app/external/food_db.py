import logging
import time
from typing import Optional

import httpx

from app.core.config import get_settings
from app.exceptions import InternalError, NotFoundError
from app.models.food import Food

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Circuit-breaker constants
# ---------------------------------------------------------------------------
_MAX_FAILURES = 3
_COOLDOWN_SECONDS = 60.0


class FoodDBClient:
    """Client for an external food-database API with local MongoDB fallback.

    Implements a simple circuit breaker: after ``_MAX_FAILURES`` consecutive
    failures the external API is skipped for ``_COOLDOWN_SECONDS``.
    """

    def __init__(self, base_url: str, timeout: float = 5.0) -> None:
        self._base_url = base_url.rstrip("/")
        self._client = httpx.AsyncClient(
            base_url=self._base_url,
            timeout=httpx.Timeout(timeout),
        )
        # Circuit-breaker state
        self._consecutive_failures: int = 0
        self._circuit_open_until: float = 0.0

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _circuit_is_open(self) -> bool:
        """Return ``True`` when the circuit breaker is tripped."""
        if self._consecutive_failures < _MAX_FAILURES:
            return False
        if time.monotonic() >= self._circuit_open_until:
            # Cooldown elapsed – allow a probe request
            self._consecutive_failures = 0
            return False
        return True

    def _record_success(self) -> None:
        self._consecutive_failures = 0

    def _record_failure(self) -> None:
        self._consecutive_failures += 1
        if self._consecutive_failures >= _MAX_FAILURES:
            self._circuit_open_until = time.monotonic() + _COOLDOWN_SECONDS
            logger.warning(
                "Circuit breaker opened – skipping external food DB for %.0fs",
                _COOLDOWN_SECONDS,
            )

    # ------------------------------------------------------------------
    # Local fallback helpers (Beanie / MongoDB)
    # ------------------------------------------------------------------

    @staticmethod
    async def _local_search(query: str, limit: int) -> list[dict]:
        """Search the local ``foods`` collection by name (case-insensitive)."""
        try:
            results = await Food.find(
                {"name": {"$regex": query, "$options": "i"}}
            ).limit(limit).to_list()
            return [r.model_dump(mode="json") for r in results]
        except Exception as exc:
            logger.error("Local food search failed: %s", exc)
            raise InternalError(detail="Food search unavailable") from exc

    @staticmethod
    async def _local_get(food_id: str) -> Optional[dict]:
        """Fetch a single food document from the local collection."""
        try:
            food = await Food.get(food_id)
            if food is None:
                return None
            return food.model_dump(mode="json")
        except Exception as exc:
            logger.error("Local food lookup failed: %s", exc)
            raise InternalError(detail="Food lookup unavailable") from exc

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def search_foods(self, query: str, limit: int = 20) -> list[dict]:
        """Search the external food database; fall back to local on failure."""
        if not self._base_url or self._circuit_is_open():
            return await self._local_search(query, limit)

        try:
            response = await self._client.get(
                "/foods/search",
                params={"query": query, "limit": limit},
            )
            response.raise_for_status()
            self._record_success()
            return response.json()
        except (httpx.TimeoutException, httpx.ConnectError, httpx.HTTPStatusError) as exc:
            self._record_failure()
            logger.warning(
                "External food search failed (%s), falling back to local DB",
                exc,
            )
            return await self._local_search(query, limit)
        except Exception as exc:
            self._record_failure()
            logger.error("Unexpected error during external food search: %s", exc)
            return await self._local_search(query, limit)

    async def get_food(self, food_id: str) -> Optional[dict]:
        """Get a food item by ID from the external DB; fall back to local."""
        if not self._base_url or self._circuit_is_open():
            return await self._local_get(food_id)

        try:
            response = await self._client.get(f"/foods/{food_id}")
            response.raise_for_status()
            self._record_success()
            return response.json()
        except (httpx.TimeoutException, httpx.ConnectError) as exc:
            self._record_failure()
            logger.warning(
                "External food get failed (%s), falling back to local DB",
                exc,
            )
            return await self._local_get(food_id)
        except httpx.HTTPStatusError as exc:
            if exc.response.status_code == 404:
                self._record_success()
                return await self._local_get(food_id)
            self._record_failure()
            logger.warning(
                "External food get returned %s, falling back to local DB",
                exc.response.status_code,
            )
            return await self._local_get(food_id)
        except Exception as exc:
            self._record_failure()
            logger.error("Unexpected error during external food get: %s", exc)
            return await self._local_get(food_id)

    async def close(self) -> None:
        """Close the underlying httpx client."""
        try:
            await self._client.aclose()
        except Exception as exc:
            logger.error("Error closing FoodDBClient: %s", exc)


# ---------------------------------------------------------------------------
# Factory
# ---------------------------------------------------------------------------

_food_db_client: Optional[FoodDBClient] = None


def get_food_db_client() -> FoodDBClient:
    """Return a module-level singleton ``FoodDBClient`` configured from settings."""
    global _food_db_client
    if _food_db_client is None:
        settings = get_settings()
        _food_db_client = FoodDBClient(base_url=settings.FOOD_DB_BASE_URL)
    return _food_db_client
