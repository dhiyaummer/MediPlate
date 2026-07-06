"""
Food & Restaurant service — placeholder implementations.

Real data will be seeded into MongoDB Atlas; for now the service
returns paginated results from the database (empty on first run).
"""
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.food import (
    FoodsListResponse,
    FoodResponse,
    RestaurantsListResponse,
    RestaurantResponse,
)
from app.utils.pagination import paginate


def _food_to_response(doc: dict) -> FoodResponse:
    return FoodResponse(
        id=str(doc["_id"]),
        name=doc["name"],
        category=doc["category"],
        calories_per_100g=doc["calories_per_100g"],
        protein_g=doc["protein_g"],
        carbs_g=doc["carbs_g"],
        fat_g=doc["fat_g"],
        fiber_g=doc["fiber_g"],
        sugar_g=doc["sugar_g"],
        sodium_mg=doc["sodium_mg"],
        is_allergen_free=doc.get("is_allergen_free", True),
        allergens=doc.get("allergens", []),
        glycemic_index=doc.get("glycemic_index"),
        image_url=doc.get("image_url"),
    )


def _restaurant_to_response(doc: dict) -> RestaurantResponse:
    return RestaurantResponse(
        id=str(doc["_id"]),
        name=doc["name"],
        description=doc.get("description"),
        cuisine_type=doc["cuisine_type"],
        address=doc["address"],
        city=doc["city"],
        rating=doc.get("rating", 0.0),
        is_healthy_certified=doc.get("is_healthy_certified", False),
        image_url=doc.get("image_url"),
    )


async def list_foods(
    db: AsyncIOMotorDatabase,
    page: int = 1,
    page_size: int = 20,
    category: str | None = None,
    search: str | None = None,
) -> FoodsListResponse:
    """Return a paginated list of foods, with optional category and search filters."""
    skip, limit = paginate(page, page_size)
    query: dict = {}
    if category:
        query["category"] = category
    if search:
        query["$text"] = {"$search": search}

    total = await db["foods"].count_documents(query)
    cursor = db["foods"].find(query).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)

    return FoodsListResponse(
        total=total,
        page=page,
        page_size=page_size,
        foods=[_food_to_response(d) for d in docs],
    )


async def list_restaurants(
    db: AsyncIOMotorDatabase,
    page: int = 1,
    page_size: int = 20,
    city: str | None = None,
    healthy_only: bool = False,
) -> RestaurantsListResponse:
    """Return a paginated list of restaurants, with optional city and health filters."""
    skip, limit = paginate(page, page_size)
    query: dict = {}
    if city:
        query["city"] = {"$regex": city, "$options": "i"}
    if healthy_only:
        query["is_healthy_certified"] = True

    total = await db["restaurants"].count_documents(query)
    cursor = db["restaurants"].find(query).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)

    return RestaurantsListResponse(
        total=total,
        page=page,
        page_size=page_size,
        restaurants=[_restaurant_to_response(d) for d in docs],
    )


# ── Personalized Meal Recommendation Logic ─────────────────────────────────────

def _get_risk_level(risk_score: int) -> str:
    """Convert risk score to risk level string."""
    if risk_score <= 30:
        return "Healthy"
    elif risk_score <= 60:
        return "Moderate Risk"
    else:
        return "High Risk"


def _get_health_message(conditions: list[str]) -> str:
    """Generate a health message based on detected conditions."""
    if not conditions:
        return "No specific health concerns detected. Maintain a balanced diet."
    
    messages = []
    for condition in conditions:
        cond_lower = condition.lower()
        if "diabetes" in cond_lower:
            messages.append("High blood sugar detected. Low glycemic meals are recommended.")
        elif "hypertension" in cond_lower or "blood pressure" in cond_lower:
            messages.append("Elevated blood pressure detected. Low sodium meals are recommended.")
        elif "cholesterol" in cond_lower or "lipid" in cond_lower:
            messages.append("High cholesterol detected. Heart-healthy foods are recommended.")
        elif "anemia" in cond_lower:
            messages.append("Low iron levels detected. Iron-rich foods are recommended.")
        elif "vitamin d" in cond_lower:
            messages.append("Vitamin D insufficiency detected. Sun-exposed foods are recommended.")
    
    return " ".join(messages) if messages else "Maintain a balanced diet for optimal health."


def _get_meal_reasons(food_name: str, conditions: list[str], foods_to_avoid: list[str]) -> str:
    """Generate reason for recommending a food item."""
    food_lower = food_name.lower()
    
    for condition in conditions:
        cond_lower = condition.lower()
        if "diabetes" in cond_lower:
            if "oat" in food_lower:
                return "Oats help reduce blood sugar spikes."
            if "quinoa" in food_lower:
                return "Quinoa has a low glycemic index, suitable for diabetes."
            if "chia" in food_lower:
                return "Chia seeds help stabilize blood sugar levels."
            if "broccoli" in food_lower:
                return "Broccoli is low-carb and supports blood sugar control."
        if "hypertension" in cond_lower or "blood pressure" in cond_lower:
            if "banana" in food_lower:
                return "Bananas provide potassium to help manage blood pressure."
            if "garlic" in food_lower:
                return "Garlic supports cardiovascular health."
            if "beet" in food_lower:
                return "Beetroot helps lower blood pressure naturally."
            if "celery" in food_lower:
                return "Celery is low-sodium and heart-friendly."
        if "cholesterol" in cond_lower or "lipid" in cond_lower:
            if "salmon" in food_lower:
                return "Salmon provides omega-3 fatty acids for heart health."
            if "avocado" in food_lower:
                return "Avocado contains healthy fats that improve cholesterol."
            if "walnut" in food_lower:
                return "Walnuts help reduce LDL cholesterol."
            if "oat" in food_lower:
                return "Oats help lower cholesterol levels."
        if "anemia" in cond_lower:
            if "spinach" in food_lower:
                return "Spinach is rich in iron for red blood cell production."
            if "lentil" in food_lower:
                return "Lentils provide plant-based iron and folate."
            if "bean" in food_lower:
                return "Beans are excellent sources of iron and protein."
            if "tofu" in food_lower:
                return "Tofu provides iron and is easily digestible."
        if "vitamin d" in cond_lower:
            if "mushroom" in food_lower:
                return "Mushrooms provide natural vitamin D when sun-exposed."
            if "fish" in food_lower:
                return "Fatty fish is a natural source of vitamin D."
            if "egg" in food_lower:
                return "Egg yolks contain vitamin D for bone health."
    
    return "This food is part of a balanced, health-conscious diet."


def _build_meal_plan(
    foods: list[dict],
    conditions: list[str],
    foods_to_avoid: list[str],
) -> list[dict]:
    """Build personalized meal plan from available foods."""
    # Define meal templates based on conditions
    meal_templates = {
        "breakfast": ["Oatmeal", "Eggs", "Greek Yogurt", "Chia Seeds", "Banana", "Avocado Toast"],
        "lunch": ["Grilled Chicken Salad", "Quinoa Bowl", "Lentil Soup", "Vegetable Stir Fry", "Brown Rice"],
        "dinner": ["Salmon", "Steamed Vegetables", "Tofu Curry", "Vegetable Soup", "Grilled Chicken"],
        "snacks": ["Nuts", "Apple", "Berries", "Carrots", "Hummus"],
    }
    
    # Filter out foods to avoid
    avoid_lower = [f.lower() for f in foods_to_avoid]
    available_foods = [f for f in foods if f.get("name", "").lower() not in avoid_lower]
    
    # Check if food exists in database
    food_names = {f["name"].lower() for f in available_foods}
    
    meals = []
    for meal_type, template_items in meal_templates.items():
        meal_items = []
        for item_name in template_items:
            # Find matching food in database
            matching = next(
                (f for f in available_foods if f["name"].lower() == item_name.lower()),
                None
            )
            if matching:
                meal_items.append({
                    "id": str(matching["_id"]),
                    "name": matching["name"],
                    "category": matching["category"],
                    "calories_per_100g": matching["calories_per_100g"],
                    "protein_g": matching["protein_g"],
                    "carbs_g": matching["carbs_g"],
                    "fat_g": matching["fat_g"],
                    "reason": _get_meal_reasons(matching["name"], conditions, foods_to_avoid),
                    "restaurant_available": True,
                })
        if meal_items:
            meals.append({
                "meal_type": meal_type.capitalize(),
                "items": meal_items,
            })
    
    return meals


def _calculate_daily_summary(meals: list[dict]) -> dict:
    """Calculate daily nutrition summary from meal plan."""
    total = {"calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0, "fiber_g": 0}
    
    for meal in meals:
        for item in meal.get("items", []):
            # Assume 100g per item for simplicity
            total["calories"] += int(item.get("calories_per_100g", 0))
            total["protein_g"] += int(item.get("protein_g", 0))
            total["carbs_g"] += int(item.get("carbs_g", 0))
            total["fat_g"] += int(item.get("fat_g", 0))
            total["fiber_g"] += int(item.get("fiber_g", 0))
    
    return total


async def get_personalized_recommendations(
    db: AsyncIOMotorDatabase,
    user_id: str,
) -> dict:
    """
    Generate personalized meal recommendations based on the user's latest
    completed medical report analysis.
    """
    from bson import ObjectId
    
    # Get user profile for calorie calculation
    user = await db["users"].find_one({"_id": ObjectId(user_id)})
    user_profile = user or {}
    
    # Get latest completed report
    report = await db["reports"].find_one(
        {"user_id": ObjectId(user_id), "status": "completed"},
        sort=[("uploaded_at", -1)]
    )
    
    if not report:
        return {
            "based_on": "No medical report",
            "conditions": [],
            "risk_level": "Healthy",
            "health_message": "Upload a medical report to receive personalized recommendations.",
            "daily_calorie_target": 2000,
            "meals": [],
            "hydration": "2-3L Water",
            "daily_summary": {
                "calories": 0,
                "protein_g": 0,
                "carbs_g": 0,
                "fat_g": 0,
                "fiber_g": 0,
            },
            "warnings": [],
            "overall_order_score": "Healthy",
        }
    
    analysis = report.get("analysis_result", {})
    conditions = analysis.get("conditions", [])
    foods_to_avoid = analysis.get("foods_to_avoid", [])
    recommended_foods = analysis.get("recommended_foods", [])
    risk_score = analysis.get("risk_score", 30)
    
    # Get all available foods
    cursor = db["foods"].find({})
    all_foods = await cursor.to_list(length=100)
    
    # Build meal plan
    meals = _build_meal_plan(all_foods, conditions, foods_to_avoid)
    
    # Calculate daily summary
    daily_summary = _calculate_daily_summary(meals)
    
    # Calculate calorie target based on user profile
    weight = user_profile.get("weight", 70)
    target_weight = user_profile.get("targetWeight", weight)
    activity_level = user_profile.get("activityLevel", "Moderate")
    
    # BMR calculation (Mifflin-St Jeor simplified)
    bmr = 10 * weight + 6.25 * 170 - 5 * 30 + 5
    multiplier = {"Light": 1.375, "Moderate": 1.55, "Active": 1.725}.get(activity_level, 1.55)
    base_calories = int(bmr * multiplier)
    
    if weight > target_weight:
        daily_calorie_target = base_calories - 450
    elif weight < target_weight:
        daily_calorie_target = base_calories + 300
    else:
        daily_calorie_target = base_calories
    
    # Generate warnings
    warnings = analysis.get("warnings", [])
    
    return {
        "based_on": "Latest Medical Report",
        "conditions": conditions,
        "risk_level": _get_risk_level(risk_score),
        "health_message": _get_health_message(conditions),
        "daily_calorie_target": daily_calorie_target,
        "meals": meals,
        "hydration": "2-3L Water",
        "daily_summary": daily_summary,
        "warnings": warnings,
        "overall_order_score": "Healthy" if risk_score <= 30 else ("Moderate Risk" if risk_score <= 60 else "High Risk"),
        "foods_to_avoid": foods_to_avoid,
        "recommended_foods": recommended_foods,
        "lifestyle": analysis.get("lifestyle", []),
    }
