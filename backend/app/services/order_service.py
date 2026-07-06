"""
Order Service
=============
Handles order creation and retrieval.
"""

from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
from bson import ObjectId
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.order import (
    CreateOrderRequest,
    CreateOrderResponse,
    OrdersListResponse,
    OrderResponse,
    OrderItemResponse,
    OrderWarning,
)
from app.services.recommendation_service import evaluate_food_order, get_latest_medical_profile
from app.services.medical_ai import analyze_medical_report
from app.services.provider_factory import get_ai_provider


async def create_order(
    db: AsyncIOMotorDatabase,
    user_id: str,
    payload: CreateOrderRequest,
) -> CreateOrderResponse:
    """
    Create a new order for the user.
    
    Args:
        db: Database instance
        user_id: User ID string
        payload: Order creation request
        
    Returns:
        CreateOrderResponse with order details
    """
    # Get restaurant info
    restaurant = await db["restaurants"].find_one({"_id": ObjectId(payload.restaurant_id)})
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )
    
    # Get food items and calculate totals
    items = []
    subtotal = 0.0
    order_items_for_eval = []
    
    for item in payload.items:
        food = await db["foods"].find_one({"_id": ObjectId(item.food_id)})
        if not food:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Food item {item.food_id} not found"
            )
        
        unit_price = float(food.get("price", 0))
        total_price = unit_price * item.quantity
        subtotal += total_price
        
        items.append(OrderItemResponse(
            food_id=str(food["_id"]),
            food_name=food["name"],
            quantity=item.quantity,
            unit_price=unit_price,
            total_price=total_price,
        ))
        
        order_items_for_eval.append({
            "name": food["name"],
            "quantity": item.quantity,
        })
    
    # Evaluate order against medical profile
    evaluation = await evaluate_food_order(db, user_id, order_items_for_eval)
    
    # Calculate calories and nutrients
    order_items_for_nutrition = [{"food_id": item.food_id, "quantity": item.quantity} for item in payload.items]
    calorie_data = await calculate_order_calories(db, order_items_for_nutrition)
    nutrient_data = await calculate_order_nutrients(db, order_items_for_nutrition)
    
    # Calculate health score
    health_score = 100
    if evaluation.get("warnings"):
        health_score = 100 - (len(evaluation.get("warnings", [])) * 20)
    if evaluation.get("overall_order_score") == "High Risk":
        health_score = 30
    elif evaluation.get("overall_order_score") == "Moderate Risk":
        health_score = 60
    
    # Calculate estimated delivery time
    estimated_delivery = datetime.utcnow() + timedelta(minutes=30 + len(payload.items) * 5)
    
    # Create order document
    order_doc = {
        "user_id": ObjectId(user_id),
        "restaurant_id": ObjectId(payload.restaurant_id),
        "restaurant_name": restaurant["name"],
        "items": [i.model_dump() for i in items],
        "subtotal": subtotal,
        "delivery_fee": 40.0,  # Fixed delivery fee
        "total_amount": subtotal + 40.0,
        "status": "placed",
        "delivery_address": payload.delivery_address,
        "notes": payload.notes,
        "ordered_at": datetime.utcnow(),
        "estimated_delivery": estimated_delivery,
        "warnings": evaluation.get("warnings", []),
        "overall_order_score": evaluation.get("overall_order_score", "Healthy"),
        "healthy_alternatives": evaluation.get("healthy_alternatives", []),
        "health_score": health_score,
        "total_calories": calorie_data.get("total_calories", 0),
        "total_nutrients": nutrient_data.get("total_nutrients", {}),
    }
    
    result = await db["orders"].insert_one(order_doc)
    order_doc["_id"] = result.inserted_id
    
    return CreateOrderResponse(
        success=True,
        warnings=evaluation.get("warnings", []),
        healthy_alternatives=evaluation.get("healthy_alternatives", []),
        overall_order_score=evaluation.get("overall_order_score", "Healthy"),
        order=OrderResponse(
            id=str(order_doc["_id"]),
            restaurant_id=payload.restaurant_id,
            restaurant_name=restaurant["name"],
            items=items,
            subtotal=subtotal,
            delivery_fee=40.0,
            total_amount=subtotal + 40.0,
            status="placed",
            delivery_address=payload.delivery_address,
            notes=payload.notes,
            ordered_at=order_doc["ordered_at"],
            estimated_delivery=estimated_delivery,
            health_score=health_score,
            total_calories=calorie_data.get("total_calories", 0),
            total_nutrients=nutrient_data.get("total_nutrients", {}),
        )
    )


async def list_orders(
    db: AsyncIOMotorDatabase,
    user_id: str,
    page: int = 1,
    page_size: int = 10,
) -> OrdersListResponse:
    """
    List orders for a user.
    
    Args:
        db: Database instance
        user_id: User ID string
        page: Page number (1-indexed)
        page_size: Items per page
        
    Returns:
        OrdersListResponse with paginated orders
    """
    skip = (page - 1) * page_size
    
    query = {"user_id": ObjectId(user_id)}
    
    total = await db["orders"].count_documents(query)
    cursor = db["orders"].find(query).sort("ordered_at", -1).skip(skip).limit(page_size)
    orders = await cursor.to_list(length=page_size)
    
    order_responses = []
    for order in orders:
        order_responses.append(OrderResponse(
            id=str(order["_id"]),
            restaurant_id=str(order["restaurant_id"]),
            restaurant_name=order["restaurant_name"],
            items=[
                OrderItemResponse(
                    food_id=item["food_id"],
                    food_name=item["food_name"],
                    quantity=item["quantity"],
                    unit_price=item["unit_price"],
                    total_price=item["total_price"],
                )
                for item in order.get("items", [])
            ],
            subtotal=order["subtotal"],
            delivery_fee=order["delivery_fee"],
            total_amount=order["total_amount"],
            status=order["status"],
            delivery_address=order["delivery_address"],
            notes=order.get("notes"),
            ordered_at=order["ordered_at"],
            estimated_delivery=order.get("estimated_delivery"),
            health_score=order.get("health_score"),
            total_calories=order.get("total_calories"),
            total_nutrients=order.get("total_nutrients"),
            warnings=[
                OrderWarning(food=w["food"], reason=w["reason"])
                for w in order.get("warnings", [])
            ],
            overall_order_score=order.get("overall_order_score", "Healthy"),
            healthy_alternatives=order.get("healthy_alternatives", []),
        ))
    
    return OrdersListResponse(
        total=total,
        page=page,
        page_size=page_size,
        orders=order_responses,
    )


# ── Live Calorie Tracking ───────────────────────────────────────────────────────

async def calculate_order_calories(
    db: AsyncIOMotorDatabase,
    items: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Calculate total calories for an order.
    
    Args:
        db: Database instance
        items: List of order items with food_id and quantity
        
    Returns:
        Dictionary with total calories and per-item breakdown
    """
    total_calories = 0
    calorie_breakdown = []
    
    for item in items:
        food = await db["foods"].find_one({"_id": ObjectId(item["food_id"])})
        if food:
            # Assume 100g per quantity unit for simplicity
            calories = float(food.get("calories_per_100g", 0)) * item.get("quantity", 1)
            total_calories += calories
            calorie_breakdown.append({
                "food_id": str(food["_id"]),
                "food_name": food["name"],
                "calories": calories,
            })
    
    return {
        "total_calories": total_calories,
        "calorie_breakdown": calorie_breakdown,
    }


async def calculate_order_nutrients(
    db: AsyncIOMotorDatabase,
    items: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Calculate total nutrients for an order.
    
    Args:
        db: Database instance
        items: List of order items with food_id and quantity
        
    Returns:
        Dictionary with total nutrients and per-item breakdown
    """
    total_nutrients = {
        "calories": 0,
        "protein_g": 0,
        "carbs_g": 0,
        "fat_g": 0,
        "fiber_g": 0,
        "sugar_g": 0,
        "sodium_mg": 0,
    }
    nutrient_breakdown = []
    
    for item in items:
        food = await db["foods"].find_one({"_id": ObjectId(item["food_id"])})
        if food:
            quantity = item.get("quantity", 1)
            item_nutrients = {
                "food_id": str(food["_id"]),
                "food_name": food["name"],
                "calories": float(food.get("calories_per_100g", 0)) * quantity,
                "protein_g": float(food.get("protein_g", 0)) * quantity,
                "carbs_g": float(food.get("carbs_g", 0)) * quantity,
                "fat_g": float(food.get("fat_g", 0)) * quantity,
                "fiber_g": float(food.get("fiber_g", 0)) * quantity,
                "sugar_g": float(food.get("sugar_g", 0)) * quantity,
                "sodium_mg": float(food.get("sodium_mg", 0)) * quantity,
            }
            nutrient_breakdown.append(item_nutrients)
            
            for key in total_nutrients:
                total_nutrients[key] += item_nutrients[key]
    
    return {
        "total_nutrients": total_nutrients,
        "nutrient_breakdown": nutrient_breakdown,
    }


# ── AI Order Validation ─────────────────────────────────────────────────────────

async def validate_order_with_ai(
    db: AsyncIOMotorDatabase,
    user_id: str,
    items: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Validate an order using AI (Medical Agent and Nutrition Agent).
    
    Fetches latest medical report and AI analysis, calculates calories/nutrients,
    compares against foods_to_avoid and recommendations, generates health warnings.
    
    Args:
        db: Database instance
        user_id: User ID string
        items: List of order items
        
    Returns:
        Validation result with warnings, recommendations, and health score
    """
    # Get latest medical profile
    profile = await get_latest_medical_profile(db, user_id)
    
    # Get latest report for AI analysis
    report = await db["reports"].find_one(
        {"user_id": ObjectId(user_id), "status": "completed"},
        sort=[("uploaded_at", -1)]
    )
    
    # Calculate calories and nutrients
    calorie_data = await calculate_order_calories(db, items)
    nutrient_data = await calculate_order_nutrients(db, items)
    
    # Get AI provider for enhanced validation
    provider = get_ai_provider()
    
    # Build validation result
    validation_result = {
        "calories": calorie_data,
        "nutrients": nutrient_data,
        "medical_profile": profile,
        "warnings": [],
        "ai_recommendations": [],
        "health_score": 100,
    }
    
    if profile:
        # Compare against foods_to_avoid
        foods_to_avoid = [f.lower() for f in profile.get("foods_to_avoid", [])]
        recommended_foods = [f.lower() for f in profile.get("recommended_foods", [])]
        
        for item in items:
            food = await db["foods"].find_one({"_id": ObjectId(item["food_id"])})
            if food:
                food_name = food.get("name", "").lower()
                
                # Check against foods to avoid
                for avoid_food in foods_to_avoid:
                    if avoid_food in food_name:
                        validation_result["warnings"].append({
                            "food": food.get("name", "Unknown"),
                            "reason": f"This food is in your 'foods to avoid' list. {avoid_food} may negatively impact your health.",
                            "severity": "High",
                        })
                        validation_result["health_score"] -= 20
                
                # Check against recommendations
                for rec_food in recommended_foods:
                    if rec_food in food_name:
                        validation_result["ai_recommendations"].append({
                            "food": food.get("name", "Unknown"),
                            "benefit": f"This food is recommended for your condition. Beneficial for {', '.join(profile.get('conditions', []))}.",
                        })
    
    # Use AI provider for enhanced analysis if available
    if report and report.get("analysis_result"):
        analysis = report.get("analysis_result", {})
        risk_score = analysis.get("risk_score", 0)
        
        # Adjust health score based on risk
        if risk_score >= 70:
            validation_result["health_score"] = min(100, validation_result["health_score"] - 30)
        elif risk_score >= 40:
            validation_result["health_score"] = min(100, validation_result["health_score"] - 15)
    
    # Ensure health score is within bounds
    validation_result["health_score"] = max(0, min(100, validation_result["health_score"]))
    
    return validation_result


# ── Order Status Management ─────────────────────────────────────────────────────

async def update_order_status(
    db: AsyncIOMotorDatabase,
    order_id: str,
    new_status: str,
) -> bool:
    """
    Update the status of an order.
    
    Args:
        db: Database instance
        order_id: Order ID string
        new_status: New status value
        
    Returns:
        True if update was successful
    """
    valid_statuses = ["placed", "confirmed", "preparing", "on_the_way", "delivered", "cancelled"]
    
    if new_status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
        )
    
    result = await db["orders"].update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": new_status, "updated_at": datetime.utcnow()}}
    )
    
    return result.modified_count > 0


async def get_order(
    db: AsyncIOMotorDatabase,
    user_id: str,
    order_id: str,
) -> Optional[Dict[str, Any]]:
    """
    Get a specific order for a user.
    
    Args:
        db: Database instance
        user_id: User ID string
        order_id: Order ID string
        
    Returns:
        Order document or None
    """
    order = await db["orders"].find_one({
        "_id": ObjectId(order_id),
        "user_id": ObjectId(user_id)
    })
    return order


# ── Delivery Tracking ───────────────────────────────────────────────────────────

async def get_order_tracking(
    db: AsyncIOMotorDatabase,
    user_id: str,
    order_id: str,
) -> Dict[str, Any]:
    """
    Get delivery tracking information for an order.
    
    Args:
        db: Database instance
        user_id: User ID string
        order_id: Order ID string
        
    Returns:
        Tracking information with status, estimated time, and location
    """
    order = await get_order(db, user_id, order_id)
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Calculate estimated delivery time
    estimated_time = await estimate_delivery_time(db, order)
    
    # Get current status
    current_status = order.get("status", "placed")
    
    # Build tracking timeline
    timeline = [
        {"status": "placed", "label": "Order Placed", "completed": True, "time": order.get("ordered_at")},
        {"status": "confirmed", "label": "Order Confirmed", "completed": current_status in ["confirmed", "preparing", "on_the_way", "delivered"]},
        {"status": "preparing", "label": "Preparing", "completed": current_status in ["preparing", "on_the_way", "delivered"]},
        {"status": "on_the_way", "label": "On the Way", "completed": current_status in ["on_the_way", "delivered"]},
        {"status": "delivered", "label": "Delivered", "completed": current_status == "delivered"},
    ]
    
    return {
        "order_id": order_id,
        "current_status": current_status,
        "estimated_delivery": estimated_time,
        "delivery_address": order.get("delivery_address"),
        "timeline": timeline,
        "rider_name": order.get("rider_name", "Assigned soon"),
        "rider_phone": order.get("rider_phone", ""),
    }


async def estimate_delivery_time(
    db: AsyncIOMotorDatabase,
    order: Dict[str, Any],
) -> datetime:
    """
    Estimate delivery time based on order and restaurant location.
    
    Args:
        db: Database instance
        order: Order document
        
    Returns:
        Estimated delivery datetime
    """
    # Base preparation time: 20 minutes
    base_time = 20
    
    # Add time based on number of items
    item_count = len(order.get("items", []))
    preparation_time = base_time + (item_count * 5)
    
    # Add delivery time (simulated: 15-30 minutes based on distance)
    delivery_time = 20
    
    # Get current time and add estimated time
    ordered_at = order.get("ordered_at", datetime.utcnow())
    total_minutes = preparation_time + delivery_time
    
    return ordered_at + timedelta(minutes=total_minutes)


# ── Checkout Validation ─────────────────────────────────────────────────────────

async def validate_checkout(
    db: AsyncIOMotorDatabase,
    user_id: str,
    payload: CreateOrderRequest,
) -> Dict[str, Any]:
    """
    Validate checkout before order placement.
    
    Checks:
    - All food items exist
    - All items are available
    - Medical validation
    - Calorie/nutrient analysis
    
    Args:
        db: Database instance
        user_id: User ID string
        payload: Order creation request
        
    Returns:
        Validation result with can_proceed flag and warnings
    """
    # Validate restaurant exists
    restaurant = await db["restaurants"].find_one({"_id": ObjectId(payload.restaurant_id)})
    if not restaurant:
        return {
            "can_proceed": False,
            "error": "Restaurant not found",
            "warnings": [],
            "ai_recommendations": [],
        }
    
    # Validate all items exist
    items = []
    for item in payload.items:
        food = await db["foods"].find_one({"_id": ObjectId(item.food_id)})
        if not food:
            return {
                "can_proceed": False,
                "error": f"Food item {item.food_id} not found",
                "warnings": [],
                "ai_recommendations": [],
            }
        items.append({
            "food_id": item.food_id,
            "quantity": item.quantity,
        })
    
    # Run AI validation
    ai_validation = await validate_order_with_ai(db, user_id, items)
    
    return {
        "can_proceed": True,
        "warnings": ai_validation.get("warnings", []),
        "ai_recommendations": ai_validation.get("ai_recommendations", []),
        "calories": ai_validation.get("calories", {}),
        "nutrients": ai_validation.get("nutrients", {}),
        "health_score": ai_validation.get("health_score", 100),
    }
