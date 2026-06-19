from datetime import datetime

from app.core.security import create_access_token, hash_password, verify_password
from app.exceptions import AuthenticationError, ConflictError, NotFoundError
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse


async def register_user(data: RegisterRequest) -> TokenResponse:
    """Register a new user and return a JWT token pair."""
    existing = await User.find_one(User.email == data.email)
    if existing is not None:
        raise ConflictError(detail="A user with this email already exists")

    hashed = hash_password(data.password)

    user = User(
        email=data.email,
        hashed_password=hashed,
        display_name=data.display_name,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    await user.insert()

    access_token = create_access_token(data={"sub": str(user.id)})

    return TokenResponse(access_token=access_token)


async def login_user(data: LoginRequest) -> TokenResponse:
    """Authenticate a user by email/password and return a JWT token."""
    user = await User.find_one(User.email == data.email)
    if user is None:
        raise AuthenticationError(detail="Invalid email or password")

    if not verify_password(data.password, user.hashed_password):
        raise AuthenticationError(detail="Invalid email or password")

    access_token = create_access_token(data={"sub": str(user.id)})

    return TokenResponse(access_token=access_token)


async def get_user_profile(user_id: str) -> User:
    """Fetch a user by their string ID."""
    from beanie import PydanticObjectId

    try:
        oid = PydanticObjectId(user_id)
    except Exception:
        raise NotFoundError(detail="User not found")

    user = await User.get(oid)
    if user is None:
        raise NotFoundError(detail="User not found")

    return user
