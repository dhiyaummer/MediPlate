from fastapi import APIRouter, Query
from typing import Optional, Union, Any
from app.schemas.food import (
    FoodsListResponse,
    RestaurantsListResponse,
    FoodRecommendationResponse,
    NoReportRecommendationResponse,
    PersonalizedRecommendationResponse,
    FoodEvaluationResponse,
)
from app.dependencies import DatabaseDep, CurrentUserDep
from app.services.food_service import list_foods, list_restaurants, get_personalized_recommendations
from app.services.recommendation_service import recommend_foods, evaluate_single_food

router = APIRouter(tags=["Food & Restaurants"])


# ── Foods ──────────────────────────────────────────────────────────────────────

@router.get(
    "/foods",
    response_model=FoodsListResponse,
    summary="List foods in the nutrition catalogue",
    description=(
        "Returns a paginated list of food items. "
        "Filter by category or use full-text search (requires a MongoDB text index on `name`)."
    ),
)
async def get_foods(
    db: DatabaseDep,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    category: Optional[str] = Query(default=None, description="Filter by food category"),
    search: Optional[str] = Query(default=None, description="Full-text search on food name"),
):
    return await list_foods(db, page, page_size, category, search)


# ── Recommendations ────────────────────────────────────────────────────────────

@router.get(
    "/food/recommendations",
    response_model=Union[FoodRecommendationResponse, NoReportRecommendationResponse],
    summary="Get personalized food recommendations based on latest medical analysis",
    description=(
        "Returns clinical food and meal suggestions tailored to the user's latest completed medical report. "
        "If no completed report exists, a helper message is returned."
    ),
)
async def get_food_recommendations(
    db: DatabaseDep,
    current_user: CurrentUserDep,
):
    user_id = str(current_user["_id"])
    return await recommend_foods(db, user_id)


# ── Personalized Meal Plan ───────────────────────────────────────────────────────

@router.get(
    "/food/meal-plan",
    response_model=PersonalizedRecommendationResponse,
    summary="Get personalized daily meal plan based on medical analysis",
    description=(
        "Returns a complete daily meal plan (breakfast, lunch, dinner, snacks) with "
        "personalized recommendations based on the user's latest completed medical report. "
        "Includes risk level, health messages, and daily nutrition summary."
    ),
)
async def get_meal_plan(
    db: DatabaseDep,
    current_user: CurrentUserDep,
):
    user_id = str(current_user["_id"])
    return await get_personalized_recommendations(db, user_id)


# ── Food Evaluation ────────────────────────────────────────────────────────────

@router.get(
    "/food/{food_id}/evaluate",
    response_model=FoodEvaluationResponse,
    summary="Evaluate a food item against user's medical profile",
    description=(
        "Returns safety status, reason, and healthy alternatives for a specific food item "
        "based on the user's latest completed medical report."
    ),
)
async def evaluate_food(
    db: DatabaseDep,
    current_user: CurrentUserDep,
    food_id: str,
):
    user_id = str(current_user["_id"])
    return await evaluate_single_food(db, user_id, food_id)


# ── Restaurants ────────────────────────────────────────────────────────────────

@router.get(
    "/restaurants",
    response_model=RestaurantsListResponse,
    summary="List available restaurants",
    description=(
        "Returns a paginated list of restaurants. "
        "Filter by city or restrict to health-certified outlets."
    ),
)
async def get_restaurants(
    db: DatabaseDep,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    city: Optional[str] = Query(default=None, description="Filter by city name"),
    healthy_only: bool = Query(default=False, description="Return only health-certified restaurants"),
):
    return await list_restaurants(db, page, page_size, city, healthy_only)

