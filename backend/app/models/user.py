from datetime import datetime
from typing import Optional, List
from app.models.base import MongoBaseModel, PyObjectId
from pydantic import Field, EmailStr


class UserModel(MongoBaseModel):
    """Represents a user document stored in MongoDB."""

    full_name: str
    email: EmailStr
    hashed_password: str
    is_active: bool = True
    is_verified: bool = False
    role: str = "patient"  # patient | nutritionist | admin
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    profile_picture_url: Optional[str] = None

    # Health profile fields (optional for backward compatibility)
    age: Optional[int] = None
    gender: Optional[str] = None
    height: Optional[int] = None  # cm
    weight: Optional[int] = None  # kg
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    diet_preference: Optional[str] = None
    food_preferences: Optional[str] = None
    activity_level: Optional[str] = None
    medical_conditions: Optional[List[str]] = None

    class Config(MongoBaseModel.Config):
        json_schema_extra = {
            "example": {
                "full_name": "Jane Doe",
                "email": "jane@example.com",
                "role": "patient",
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