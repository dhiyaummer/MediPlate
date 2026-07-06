from fastapi import APIRouter
from typing import Annotated
from fastapi import Depends

from app.schemas.auth import ProfileUpdate, ProfileResponse
from app.dependencies import DatabaseDep, get_current_user_id
from app.services.auth_service import get_user_profile, update_user_profile

router = APIRouter(prefix="/api", tags=["Profile"])


@router.get(
    "/profile",
    response_model=ProfileResponse,
    summary="Get authenticated user's complete profile",
    description=(
        "Returns the complete profile of the currently authenticated user including "
        "health profile fields. Requires a valid Bearer token in the Authorization header."
    ),
)
async def get_profile(
    user_id: Annotated[str, Depends(get_current_user_id)],
    db: DatabaseDep,
):
    return await get_user_profile(db, user_id)


@router.put(
    "/profile",
    response_model=ProfileResponse,
    summary="Update authenticated user's profile",
    description=(
        "Updates the profile of the currently authenticated user. "
        "Only provided fields are updated; unspecified fields are not overwritten. "
        "Requires a valid Bearer token in the Authorization header."
    ),
)
async def update_profile(
    payload: ProfileUpdate,
    user_id: Annotated[str, Depends(get_current_user_id)],
    db: DatabaseDep,
):
    return await update_user_profile(db, user_id, payload)