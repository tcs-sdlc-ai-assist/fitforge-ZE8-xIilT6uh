from beanie import PydanticObjectId
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.security import verify_token
from app.exceptions import AuthenticationError, AuthorizationError
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    """Verify the JWT and return the corresponding ``User`` document.

    Raises ``AuthenticationError`` when the token is invalid or the user no
    longer exists in the database.
    """
    payload = verify_token(token)
    user_id: str = payload["sub"]

    try:
        oid = PydanticObjectId(user_id)
    except Exception:
        raise AuthenticationError(detail="Invalid user identifier in token")

    user = await User.get(oid)
    if user is None:
        raise AuthenticationError(detail="User not found")

    return user


async def require_coach(
    current_user: User = Depends(get_current_user),
) -> User:
    """Dependency that ensures the authenticated user has the *coach* role.

    Raises ``AuthorizationError`` when the user is not a coach.
    """
    if current_user.role != "coach":
        raise AuthorizationError(detail="Coach role required")
    return current_user
