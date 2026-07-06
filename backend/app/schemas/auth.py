from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, field_validator
import re


# ── Request schemas ────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=64)
    role: str = Field(default="patient", pattern="^(patient|nutritionist)$")

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not re.search(r"[A-Z]", v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not re.search(r"[0-9]", v):
            raise ValueError("Password must contain at least one digit.")
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "full_name": "Jane Doe",
                "email": "jane@example.com",
                "password": "SecurePass1",
                "role": "patient",
            }
        }


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    class Config:
        json_schema_extra = {
            "example": {"email": "jane@example.com", "password": "SecurePass1"}
        }


# ── Response schemas ───────────────────────────────────────────────────────────

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


class UserProfileResponse(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    role: str
    is_active: bool
    is_verified: bool
    profile_picture_url: Optional[str] = None
    created_at: datetime

    # Health profile fields
    age: Optional[int] = None
    gender: Optional[str] = None
    height: Optional[int] = None
    weight: Optional[int] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    diet_preference: Optional[str] = None
    food_preferences: Optional[str] = None
    activity_level: Optional[str] = None
    medical_conditions: Optional[List[str]] = None

    class Config:
        from_attributes = True


class RegisterResponse(BaseModel):
    message: str
    user: UserProfileResponse


# ── Profile Update schemas ─────────────────────────────────────────────────────

class ProfileUpdate(BaseModel):
    """Schema for updating user profile - all fields optional for partial updates."""
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    age: Optional[int] = Field(None, ge=1, le=120)
    gender: Optional[str] = None
    height: Optional[int] = Field(None, ge=100, le=250)  # cm
    weight: Optional[int] = Field(None, ge=20, le=300)  # kg
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    diet_preference: Optional[str] = None
    food_preferences: Optional[str] = None
    activity_level: Optional[str] = None
    medical_conditions: Optional[List[str]] = None

    class Config:
        json_schema_extra = {
            "example": {
                "full_name": "Jane Doe",
                "age": 30,
                "gender": "Female",
                "height": 170,
                "weight": 65,
                "blood_group": "A+",
                "allergies": "Peanuts, Shellfish",
                "diet_preference": "Low Sodium",
                "food_preferences": "Vegetarian",
                "activity_level": "Moderate",
                "medical_conditions": ["diabetes", "hypertension"],
            }
        }


class ProfileResponse(BaseModel):
    """Response schema for profile GET and PUT endpoints."""
    id: str
    full_name: str
    email: EmailStr
    role: str
    is_active: bool
    is_verified: bool
    profile_picture_url: Optional[str] = None
    created_at: datetime

    # Health profile fields
    age: Optional[int] = None
    gender: Optional[str] = None
    height: Optional[int] = None
    weight: Optional[int] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    diet_preference: Optional[str] = None
    food_preferences: Optional[str] = None
    activity_level: Optional[str] = None
    medical_conditions: Optional[List[str]] = None

    class Config:
        from_attributes = True