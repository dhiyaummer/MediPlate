from fastapi import APIRouter
from app.schemas.auth import (
    RegisterRequest,
    RegisterResponse,
    LoginRequest,
    TokenResponse,
    UserProfileResponse,
    ProfileUpdate,
    ProfileResponse,
)
from app.dependencies import DatabaseDep, get_current_user_id, CurrentUserDep
from app.services.auth_service import register_user, login_user, get_user_profile, update_user_profile
from typing import Annotated
from fastapi import Depends

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=201,
    summary="Register a new user account",
    description=(
        "Creates a new user with the provided credentials.  "
        "Returns the created user profile along with a success message.  "
        "Raises **409** if the email address is already in use."
    ),
)
async def register(payload: RegisterRequest, db: DatabaseDep):
    result = await register_user(db, payload)
    return result


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate and obtain a JWT token",
    description=(
        "Validates the user's email and password.  "
        "Returns a Bearer JWT token on success.  "
        "Raises **401** for invalid credentials."
    ),
)
async def login(payload: LoginRequest, db: DatabaseDep):
    return await login_user(db, payload)


@router.get(
    "/profile",
    response_model=UserProfileResponse,
    summary="Get authenticated user's profile",
    description=(
        "Returns the profile of the currently authenticated user.  "
        "Requires a valid Bearer token in the Authorization header."
    ),
)
async def profile(
    user_id: Annotated[str, Depends(get_current_user_id)],
    db: DatabaseDep,
):
    return await get_user_profile(db, user_id)


@router.put(
    "/profile",
    response_model=ProfileResponse,
    summary="Update authenticated user's profile",
    description=(
        "Updates the profile of the currently authenticated user.  "
        "Only provided fields are updated.  "
        "Requires a valid Bearer token in the Authorization header.  "
        "Raises **404** if the user is not found."
    ),
)
async def update_profile(
    payload: ProfileUpdate,
    user_id: Annotated[str, Depends(get_current_user_id)],
    db: DatabaseDep,
):
    return await update_user_profile(db, user_id, payload)
