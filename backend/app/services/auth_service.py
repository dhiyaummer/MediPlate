"""
Auth service — production-safe implementation
"""

from datetime import datetime
from bson import ObjectId
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    UserProfileResponse,
    ProfileUpdate,
    ProfileResponse,
)

from app.utils.password import hash_password, verify_password
print("hash_password imported from:", hash_password.__module__)
print("hash_password function:", hash_password)
from app.utils.jwt import create_access_token
from app.config import get_settings

settings = get_settings()


# -----------------------------
# Helper: Safe Mongo Serializer
# -----------------------------
def _serialize_user(user: dict) -> UserProfileResponse:
    return UserProfileResponse(
        id=str(user.get("_id")),
        full_name=user.get("full_name"),
        email=user.get("email"),
        role=user.get("role", "user"),
        is_active=user.get("is_active", True),
        is_verified=user.get("is_verified", False),
        profile_picture_url=user.get("profile_picture_url"),
        created_at=user.get("created_at"),
        # Health profile fields
        age=user.get("age"),
        gender=user.get("gender"),
        height=user.get("height"),
        weight=user.get("weight"),
        blood_group=user.get("blood_group"),
        allergies=user.get("allergies"),
        diet_preference=user.get("diet_preference"),
        food_preferences=user.get("food_preferences"),
        activity_level=user.get("activity_level"),
        medical_conditions=user.get("medical_conditions"),
    )


def _serialize_profile(user: dict) -> ProfileResponse:
    return ProfileResponse(
        id=str(user.get("_id")),
        full_name=user.get("full_name"),
        email=user.get("email"),
        role=user.get("role", "user"),
        is_active=user.get("is_active", True),
        is_verified=user.get("is_verified", False),
        profile_picture_url=user.get("profile_picture_url"),
        created_at=user.get("created_at"),
        # Health profile fields
        age=user.get("age"),
        gender=user.get("gender"),
        height=user.get("height"),
        weight=user.get("weight"),
        blood_group=user.get("blood_group"),
        allergies=user.get("allergies"),
        diet_preference=user.get("diet_preference"),
        food_preferences=user.get("food_preferences"),
        activity_level=user.get("activity_level"),
        medical_conditions=user.get("medical_conditions"),
    )


# -----------------------------
# Register User
# -----------------------------
async def register_user(db: AsyncIOMotorDatabase, payload: RegisterRequest) -> dict:
    
    try:
        # Check existing user
        existing = await db["users"].find_one({"email": payload.email})
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered",
            )

        # Hash password safely
        hashed_pw = hash_password(payload.password)

        # Build user document
        user_doc = {
            "_id": ObjectId(),
            "full_name": payload.full_name,
            "email": payload.email,
            "hashed_password": hashed_pw,
            "role": getattr(payload, "role", "user"),
            "is_active": True,
            "is_verified": False,
            "profile_picture_url": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }

        # Insert into DB
        result = await db["users"].insert_one(user_doc)
        user_doc["_id"] = result.inserted_id

        return {
            "message": "Account created successfully",
            "user": _serialize_user(user_doc),
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Registration failed: {str(e)}",
        )


# -----------------------------
# Login User
# -----------------------------
async def login_user(db: AsyncIOMotorDatabase, payload: LoginRequest) -> TokenResponse:
    try:
        user = await db["users"].find_one({"email": payload.email})

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not verify_password(payload.password, user["hashed_password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account disabled",
            )

        token = create_access_token(
            subject=str(user["_id"]),
            extra_claims={
                "role": user.get("role", "user"),
                "email": user["email"],
            },
        )

        return TokenResponse(
            access_token=token,
            token_type="bearer",
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Login failed: {str(e)}",
        )


# -----------------------------
# Get User Profile
# -----------------------------
async def get_user_profile(db: AsyncIOMotorDatabase, user_id: str) -> UserProfileResponse:
    try:
        user = await db["users"].find_one({"_id": ObjectId(user_id)})

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        return _serialize_user(user)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Profile fetch failed: {str(e)}",
        )


# -----------------------------
# Update User Profile
# -----------------------------
async def update_user_profile(db: AsyncIOMotorDatabase, user_id: str, payload: ProfileUpdate) -> ProfileResponse:
    try:
        # Build update document with only provided fields
        update_data = {}
        if payload.full_name is not None:
            update_data["full_name"] = payload.full_name
        if payload.age is not None:
            update_data["age"] = payload.age
        if payload.gender is not None:
            update_data["gender"] = payload.gender
        if payload.height is not None:
            update_data["height"] = payload.height
        if payload.weight is not None:
            update_data["weight"] = payload.weight
        if payload.blood_group is not None:
            update_data["blood_group"] = payload.blood_group
        if payload.allergies is not None:
            update_data["allergies"] = payload.allergies
        if payload.diet_preference is not None:
            update_data["diet_preference"] = payload.diet_preference
        if payload.food_preferences is not None:
            update_data["food_preferences"] = payload.food_preferences
        if payload.activity_level is not None:
            update_data["activity_level"] = payload.activity_level
        if payload.medical_conditions is not None:
            update_data["medical_conditions"] = payload.medical_conditions

        # Always update the updated_at timestamp
        update_data["updated_at"] = datetime.utcnow()

        # Update user in database
        result = await db["users"].update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        # Fetch updated user
        updated_user = await db["users"].find_one({"_id": ObjectId(user_id)})
        return _serialize_profile(updated_user)

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Profile update failed: {str(e)}",
        )