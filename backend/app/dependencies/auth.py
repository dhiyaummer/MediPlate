from typing import Annotated
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_database
from app.utils.jwt import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# ── Database dependency ────────────────────────────────────────────────────────

async def get_db() -> AsyncIOMotorDatabase:
    """Yield the shared async MongoDB database instance."""
    return get_database()


DatabaseDep = Annotated[AsyncIOMotorDatabase, Depends(get_db)]


# ── Auth dependencies ──────────────────────────────────────────────────────────

async def get_current_user_id(
    token: Annotated[str, Depends(oauth2_scheme)],
) -> str:
    """
    Validate the Bearer token and return the user ID (subject claim).
    Raises HTTP 401 if the token is missing, expired, or invalid.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_access_token(token)
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        return user_id
    except JWTError:
        raise credentials_exception


async def get_current_user(
    user_id: Annotated[str, Depends(get_current_user_id)],
    db: DatabaseDep,
) -> dict:
    """
    Fetch the full user document from MongoDB.
    Raises HTTP 401 if the user no longer exists or is inactive.
    """
    from bson import ObjectId

    user = await db["users"].find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled.",
        )
    return user


CurrentUserDep = Annotated[dict, Depends(get_current_user)]


# ── Role guard ─────────────────────────────────────────────────────────────────

def require_role(*roles: str):
    """
    Factory that returns a dependency enforcing the caller has one of the given roles.

    Usage::

        @router.get("/admin-only")
        async def admin_endpoint(user: Annotated[dict, Depends(require_role("admin"))]):
            ...
    """

    async def _check_role(current_user: CurrentUserDep) -> dict:
        if current_user.get("role") not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access restricted to roles: {', '.join(roles)}.",
            )
        return current_user

    return _check_role
