from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Dict, Any, List, Optional


async def get_latest_medical_profile(
    db: AsyncIOMotorDatabase,
    user_id: str,
) -> Optional[Dict[str, Any]]:
    """
    Retrieve the user's latest completed medical report and convert it
    into a structured medical profile.
    """
    report = await db["reports"].find_one(
        {"user_id": ObjectId(user_id), "status": "completed"},
        sort=[("uploaded_at", -1)],
    )
    if not report:
        return None

    analysis_result = report.get("analysis_result") or {}
    return {
        "conditions": analysis_result.get("conditions") or [],
        "foods_to_avoid": analysis_result.get("foods_to_avoid") or [],
        "recommended_foods": analysis_result.get("recommended_foods") or [],
        "warnings": analysis_result.get("warnings") or [],
        "risk_score": analysis_result.get("risk_score") or 0,
    }


async def recommend_foods(
    db: AsyncIOMotorDatabase,
    user_id: str,
) -> Dict[str, Any]:
    """
    Generate personalized food and menu recommendations for the user.
    """
    profile = await get_latest_medical_profile(db, user_id)
    if not profile:
        return {
            "medical_profile": None,
            "message": "Upload a medical report to receive personalized recommendations.",
        }

    conditions = profile.get("conditions", [])
    recommended_keywords = profile.get("recommended_foods", [])
    avoid_keywords = profile.get("foods_to_avoid", [])

    # Fetch all foods in catalog
    cursor = db["foods"].find({})
    all_foods = await cursor.to_list(length=100)

    recommended_menu = []
    for food in all_foods:
        food_name = food.get("name", "").lower()
        food_category = food.get("category", "").lower()

        # Check avoid list
        should_avoid = False
        for avoid_word in avoid_keywords:
            if avoid_word.lower() in food_name or avoid_word.lower() in food_category:
                should_avoid = True
                break

        if should_avoid:
            continue

        # Check direct recommended foods matches
        is_recommended = False
        for rec_word in recommended_keywords:
            if rec_word.lower() in food_name or rec_word.lower() in food_category:
                is_recommended = True
                break

        # Check conditions-driven rules
        # If Anemia: recommend Spinach, Lentils, Beans, Tofu
        if any("anemia" in c.lower() for c in conditions):
            anemia_safe = ["spinach", "lentil", "beans", "tofu", "oats"]
            if any(as_food in food_name for as_food in anemia_safe):
                is_recommended = True

        if is_recommended:
            recommended_menu.append(food)

    # Fallback/fill values if the menu is too small — find other foods that are safe
    if len(recommended_menu) < 4:
        for food in all_foods:
            if food not in recommended_menu:
                food_name = food.get("name", "").lower()
                should_avoid = False
                for avoid_word in avoid_keywords:
                    if avoid_word.lower() in food_name:
                        should_avoid = True
                        break
                if not should_avoid:
                    recommended_menu.append(food)
                    if len(recommended_menu) >= 6:
                        break

    # Format using food_service mapper helper
    from app.services.food_service import _food_to_response
    formatted_menu = [_food_to_response(f) for f in recommended_menu]

    return {
        "based_on": "Latest Medical Report",
        "conditions": conditions,
        "recommended_foods": recommended_keywords,
        "avoid_foods": avoid_keywords,
        "recommended_menu": formatted_menu,
    }


async def evaluate_food_order(
    db: AsyncIOMotorDatabase,
    user_id: str,
    items: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Compare ordered food items against the user's medical profile to
    provide warning check, healthy alternatives, and overall risk scoring.
    """
    profile = await get_latest_medical_profile(db, user_id)
    if not profile:
        return {
            "warnings": [],
            "healthy_alternatives": [],
            "overall_order_score": "Healthy",
        }

    warnings = []
    healthy_alternatives = set()
    conditions = [c.lower() for c in profile.get("conditions", [])]
    risk_score = profile.get("risk_score", 0)

    # Construct active condition flags
    diabetes_active = any("diabetes" in c or "diabetic" in c for c in conditions)
    hypertension_active = any("hypertension" in c or "blood pressure" in c for c in conditions)
    cholesterol_active = any("cholesterol" in c or "hyperlipidemia" in c or "lipid" in c for c in conditions)
    anemia_active = any("anemia" in c or "anemic" in c for c in conditions)

    # 1. Diabetes warning list
    diabetes_risky = ["cake", "ice cream", "soda", "white rice", "sugary drinks", "coke", "pepsi"]
    diabetes_alts = ["Oatmeal", "Quinoa", "Chia seeds", "Brown rice"]

    # 2. Hypertension warning list
    hypertension_risky = ["fries", "pizza", "pickles", "chips", "instant noodles", "salt"]
    hypertension_alts = ["Grilled Chicken Salad", "Vegetable Soup", "Celery", "Bananas"]

    # 3. High Cholesterol / Hyperlipidemia warning list
    cholesterol_risky = ["burger", "fried chicken", "butter chicken", "bacon", "cream pasta", "butter"]
    cholesterol_alts = ["Salmon", "Avocado", "Walnuts", "Oats"]

    # 4. Anemia recommended
    anemia_recs = ["Spinach", "Lentils", "Beans", "Tofu"]

    # Evaluate each ordered item
    for item in items:
        food_name = item.get("name", "").lower()

        # Check Diabetes Rule
        if diabetes_active:
            for risky in diabetes_risky:
                if risky in food_name:
                    warnings.append({
                        "food": item.get("name", "TBD"),
                        "reason": "High sugar/glycemic content may worsen diabetes.",
                    })
                    healthy_alternatives.update(diabetes_alts)
                    break

        # Check Hypertension Rule
        if hypertension_active:
            for risky in hypertension_risky:
                if risky in food_name:
                    warnings.append({
                        "food": item.get("name", "TBD"),
                        "reason": "High sodium intake may worsen hypertension.",
                    })
                    healthy_alternatives.update(hypertension_alts)
                    break

        # Check Cholesterol Rule
        if cholesterol_active:
            for risky in cholesterol_risky:
                if risky in food_name:
                    warnings.append({
                        "food": item.get("name", "TBD"),
                        "reason": "High saturated fat and cholesterol may worsen hyperlipidemia.",
                    })
                    healthy_alternatives.update(cholesterol_alts)
                    break

    # Add Anemia recommendations to alternatives if active
    if anemia_active:
        healthy_alternatives.update(anemia_recs)

    # Calculate overall risk score
    # Healthy, Moderate Risk, High Risk
    if not warnings:
        overall_order_score = "Healthy"
    else:
        # High Risk if:
        # - multiple warnings (>= 2)
        # - or latest report risk score is high (>= 70) and there is at least one warning
        if len(warnings) >= 2 or risk_score >= 70:
            overall_order_score = "High Risk"
        else:
            overall_order_score = "Moderate Risk"

    return {
        "warnings": warnings,
        "healthy_alternatives": sorted(list(healthy_alternatives)),
        "overall_order_score": overall_order_score,
    }


async def evaluate_single_food(
    db: AsyncIOMotorDatabase,
    user_id: str,
    food_id: str,
) -> dict:
    """
    Evaluate a single food item against the user's medical profile.
    Returns status, reason, and healthy alternatives.
    """
    profile = await get_latest_medical_profile(db, user_id)
    
    # Get food details
    food_doc = await db["foods"].find_one({"_id": ObjectId(food_id)})
    if not food_doc:
        return {
            "food_id": food_id,
            "food_name": "Unknown",
            "status": "Neutral",
            "reason": "Food not found in database.",
            "healthy_alternatives": [],
            "risk_level": "Low",
        }
    
    food_name = food_doc.get("name", "")
    food_lower = food_name.lower()
    
    if not profile:
        return {
            "food_id": food_id,
            "food_name": food_name,
            "status": "Neutral",
            "reason": "No medical report available. Upload a report for personalized recommendations.",
            "healthy_alternatives": [],
            "risk_level": "Low",
        }
    
    conditions = [c.lower() for c in profile.get("conditions", [])]
    foods_to_avoid = [f.lower() for f in profile.get("foods_to_avoid", [])]
    recommended_foods = [f.lower() for f in profile.get("recommended_foods", [])]
    
    # Check if food is in avoid list
    for avoid_food in foods_to_avoid:
        if avoid_food in food_lower:
            return {
                "food_id": food_id,
                "food_name": food_name,
                "status": "Very Risky",
                "reason": f"This food is listed in your 'foods to avoid' list. {avoid_food} may negatively impact your health.",
                "healthy_alternatives": ["Oatmeal", "Grilled Chicken Salad", "Vegetable Soup", "Salmon"],
                "risk_level": "High",
            }
    
    # Check if food is recommended
    for rec_food in recommended_foods:
        if rec_food in food_lower:
            return {
                "food_id": food_id,
                "food_name": food_name,
                "status": "Recommended",
                "reason": f"This food is recommended for your condition. Rich in nutrients beneficial for {', '.join(profile.get('conditions', []))}.",
                "healthy_alternatives": [],
                "risk_level": "Low",
            }
    
    # Condition-based evaluation
    diabetes_active = any("diabetes" in c or "diabetic" in c for c in conditions)
    hypertension_active = any("hypertension" in c or "blood pressure" in c for c in conditions)
    cholesterol_active = any("cholesterol" in c or "hyperlipidemia" in c or "lipid" in c for c in conditions)
    anemia_active = any("anemia" in c or "anemic" in c for c in conditions)
    
    # Diabetes risky foods
    if diabetes_active:
        diabetes_risky = ["cake", "ice cream", "soda", "white rice", "sugary", "coke", "pepsi", "bread", "pasta", "candy"]
        for risky in diabetes_risky:
            if risky in food_lower:
                return {
                    "food_id": food_id,
                    "food_name": food_name,
                    "status": "Risky",
                    "reason": "High sugar/glycemic content may worsen diabetes.",
                    "healthy_alternatives": ["Oatmeal", "Quinoa", "Chia seeds", "Brown rice"],
                    "risk_level": "High",
                }
    
    # Hypertension risky foods
    if hypertension_active:
        hypertension_risky = ["fries", "pizza", "pickles", "chips", "instant noodles", "salt", "bacon", "processed"]
        for risky in hypertension_risky:
            if risky in food_lower:
                return {
                    "food_id": food_id,
                    "food_name": food_name,
                    "status": "Risky",
                    "reason": "High sodium content may worsen hypertension.",
                    "healthy_alternatives": ["Grilled Chicken Salad", "Vegetable Soup", "Bananas", "Garlic"],
                    "risk_level": "High",
                }
    
    # Cholesterol risky foods
    if cholesterol_active:
        cholesterol_risky = ["burger", "fried chicken", "butter chicken", "bacon", "cream pasta", "butter", "cheese"]
        for risky in cholesterol_risky:
            if risky in food_lower:
                return {
                    "food_id": food_id,
                    "food_name": food_name,
                    "status": "Risky",
                    "reason": "High saturated fat may worsen cholesterol levels.",
                    "healthy_alternatives": ["Salmon", "Avocado", "Walnuts", "Oats"],
                    "risk_level": "High",
                }
    
    # Anemia recommended foods
    if anemia_active:
        anemia_recs = ["spinach", "lentil", "beans", "tofu"]
        for rec in anemia_recs:
            if rec in food_lower:
                return {
                    "food_id": food_id,
                    "food_name": food_name,
                    "status": "Recommended",
                    "reason": "Rich in iron, beneficial for anemia.",
                    "healthy_alternatives": [],
                    "risk_level": "Low",
                }
    
    # Default: Neutral
    return {
        "food_id": food_id,
        "food_name": food_name,
        "status": "Neutral",
        "reason": "This food is neither recommended nor restricted for your conditions.",
        "healthy_alternatives": [],
        "risk_level": "Low",
    }
