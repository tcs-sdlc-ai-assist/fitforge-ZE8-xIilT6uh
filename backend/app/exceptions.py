import logging
from typing import Optional

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.schemas.common import ErrorResponse  # noqa: F401 – used for documentation

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Base exception
# ---------------------------------------------------------------------------

class AppException(Exception):
    """Base application exception that all domain errors inherit from."""

    status_code: int = 500
    error_code: Optional[str] = None

    def __init__(
        self,
        detail: str = "An unexpected error occurred",
        status_code: Optional[int] = None,
        error_code: Optional[str] = None,
    ) -> None:
        self.detail = detail
        if status_code is not None:
            self.status_code = status_code
        if error_code is not None:
            self.error_code = error_code
        super().__init__(self.detail)


# ---------------------------------------------------------------------------
# Concrete exception subclasses
# ---------------------------------------------------------------------------

class ValidationError(AppException):
    status_code: int = 400
    error_code: str = "VALIDATION_ERROR"

    def __init__(self, detail: str = "Validation error") -> None:
        super().__init__(detail=detail, status_code=self.status_code, error_code=self.error_code)


class AuthenticationError(AppException):
    status_code: int = 401
    error_code: str = "AUTHENTICATION_ERROR"

    def __init__(self, detail: str = "Authentication required") -> None:
        super().__init__(detail=detail, status_code=self.status_code, error_code=self.error_code)


class AuthorizationError(AppException):
    status_code: int = 403
    error_code: str = "AUTHORIZATION_ERROR"

    def __init__(self, detail: str = "Permission denied") -> None:
        super().__init__(detail=detail, status_code=self.status_code, error_code=self.error_code)


class ConsentError(AppException):
    status_code: int = 403
    error_code: str = "CONSENT_ERROR"

    def __init__(self, detail: str = "Consent required") -> None:
        super().__init__(detail=detail, status_code=self.status_code, error_code=self.error_code)


class NotFoundError(AppException):
    status_code: int = 404
    error_code: str = "NOT_FOUND"

    def __init__(self, detail: str = "Resource not found") -> None:
        super().__init__(detail=detail, status_code=self.status_code, error_code=self.error_code)


class ConflictError(AppException):
    status_code: int = 409
    error_code: str = "CONFLICT"

    def __init__(self, detail: str = "Resource conflict") -> None:
        super().__init__(detail=detail, status_code=self.status_code, error_code=self.error_code)


class InternalError(AppException):
    status_code: int = 500
    error_code: str = "INTERNAL_ERROR"

    def __init__(self, detail: str = "Internal server error") -> None:
        super().__init__(detail=detail, status_code=self.status_code, error_code=self.error_code)


# ---------------------------------------------------------------------------
# Exception handler registration
# ---------------------------------------------------------------------------

def register_exception_handlers(app: FastAPI) -> None:
    """Register global exception handlers on the FastAPI application."""

    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail, "error_code": exc.error_code},
        )

    @app.exception_handler(RequestValidationError)
    async def request_validation_error_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        errors = []
        for error in exc.errors():
            loc = " -> ".join(str(part) for part in error.get("loc", []))
            errors.append(
                {
                    "location": loc,
                    "message": error.get("msg", ""),
                    "type": error.get("type", ""),
                }
            )
        return JSONResponse(
            status_code=422,
            content={
                "detail": "Request validation failed",
                "error_code": "VALIDATION_ERROR",
                "errors": errors,
            },
        )

    @app.exception_handler(Exception)
    async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled exception: %s", exc)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error", "error_code": "INTERNAL_ERROR"},
        )
