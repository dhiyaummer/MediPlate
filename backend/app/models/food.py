from datetime import datetime
from typing import Optional
from app.models.base import MongoBaseModel, PyObjectId
from pydantic import Field


class FoodModel(MongoBaseModel):
    """Represents a food item in the nutrition catalogue."""

    name: str
    category: str                          # fruit, vegetable, protein, grain, …
    calories_per_100g: float
    protein_g: float
    carbs_g: float
    fat_g: float
    fiber_g: float
    sugar_g: float
    sodium_mg: float
    is_allergen_free: bool = True
    allergens: list[str] = []              # gluten, dairy, nuts, …
    glycemic_index: Optional[int] = None
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class RestaurantModel(MongoBaseModel):
    """Represents a restaurant or food outlet."""

    name: str
    description: Optional[str] = None
    cuisine_type: str
    address: str
    city: str
    rating: float = 0.0
    is_healthy_certified: bool = False
    menu_items: list[dict] = []
    contact_phone: Optional[str] = None
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
