import logging
from typing import Optional

from jose import JWTError, jwt
from redis.asyncio import Redis
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.core.config import get_settings

logger = logging.getLogger(__name__)

_RATE_LIMIT = 100
_WINDOW_SECONDS = 60


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Per-user (JWT) or per-IP rate limiter backed by Redis.

    Allows up to ``_RATE_LIMIT`` requests per ``_WINDOW_SECONDS`` window.
    Authenticated requests are tracked by user id extracted from the JWT;
    unauthenticated requests fall back to the client IP address.
    """

    def __init__(self, app, redis: Redis) -> None:  # type: ignore[override]
        super().__init__(app)
        self.redis = redis

    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        identifier = self._extract_identifier(request)
        if identifier is None:
            # Fallback to client IP
            identifier = request.client.host if request.client else "unknown"

        key = f"rate_limit:{identifier}"

        try:
            current = await self.redis.incr(key)
            if current == 1:
                await self.redis.expire(key, _WINDOW_SECONDS)

            if current > _RATE_LIMIT:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests", "error_code": "RATE_LIMIT_EXCEEDED"},
                )
        except Exception:
            # If Redis is unavailable, allow the request through and log the
            # error so rate-limiting degrades gracefully.
            logger.warning("Rate-limit check failed; allowing request through", exc_info=True)

        return await call_next(request)

    @staticmethod
    def _extract_identifier(request: Request) -> Optional[str]:
        """Try to extract the user id from the Authorization header JWT."""
        auth_header: Optional[str] = request.headers.get("authorization")
        if auth_header is None or not auth_header.lower().startswith("bearer "):
            return None

        token = auth_header.split(" ", 1)[1]
        settings = get_settings()

        try:
            payload = jwt.decode(
                token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
            )
            user_id = payload.get("sub")
            if user_id is not None:
                return str(user_id)
        except JWTError:
            pass

        return None
