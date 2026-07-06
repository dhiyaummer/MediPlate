from typing import Optional
from pydantic import BaseModel


class FoodResponse(BaseModel):
    id: str
    name: str
    category: str
    calories_per_100g: float
    protein_g: float
    carbs_g: float
    fat_g: float
    fiber_g: float
    sugar_g: float
    sodium_mg: float
    is_allergen_free: bool
    allergens: list[str]
    glycemic_index: Optional[int] = None
    image_url: Optional[str] = None


class FoodsListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    foods: list[FoodResponse]


class RestaurantResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    cuisine_type: str
    address: str
    city: str
    rating: float
    is_healthy_certified: bool
    image_url: Optional[str] = None


class RestaurantsListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    restaurants: list[RestaurantResponse]


class FoodRecommendationResponse(BaseModel):
    based_on: str
    conditions: list[str]
    recommended_foods: list[str]
    avoid_foods: list[str]
    recommended_menu: list[FoodResponse]


class NoReportRecommendationResponse(BaseModel):
    medical_profile: Optional[dict] = None
    message: str


# ── Personalized Meal Recommendation Schemas ───────────────────────────────────

class MealItem(BaseModel):
    """A single food item in a meal recommendation."""
    id: str
    name: str
    category: str
    calories_per_100g: float
    protein_g: float
    carbs_g: float
    fat_g: float
    reason: str
    restaurant_available: bool


class MealRecommendation(BaseModel):
    """A meal recommendation with multiple items."""
    meal_type: str  # Breakfast, Lunch, Dinner, Snacks
    items: list[MealItem]


class DailyNutritionSummary(BaseModel):
    """Daily nutrition summary for the meal plan."""
    calories: int
    protein_g: int
    carbs_g: int
    fat_g: int
    fiber_g: int


class PersonalizedRecommendationResponse(BaseModel):
    """Response for personalized meal recommendations based on medical analysis."""
    based_on: str
    conditions: list[str]
    risk_level: str  # Healthy, Moderate Risk, High Risk
    health_message: str
    daily_calorie_target: int
    meals: list[MealRecommendation]
    hydration: str
    daily_summary: DailyNutritionSummary
    warnings: list[str]
    overall_order_score: str
    foods_to_avoid: list[str] = []
    recommended_foods: list[str] = []
    lifestyle: list[str] = []


# ── Food Evaluation Schema ─────────────────────────────────────────────────────

class FoodEvaluationResponse(BaseModel):
    """Response for evaluating a single food item against medical conditions."""
    food_id: str
    food_name: str
    status: str  # Recommended, Neutral, Risky, Very Risky
    reason: str
    healthy_alternatives: list[str]
    risk_level: str  # Low, Medium, High

