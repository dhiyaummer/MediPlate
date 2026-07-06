"""
Conversation Memory Module
===========================
Lightweight conversation memory for personalization.
"""

import logging
from typing import Dict, Any, Optional, List
from datetime import datetime

logger = logging.getLogger("app.services.conversation_memory")

# In-memory storage (in production, use Redis or database)
_memory_store: Dict[str, Dict[str, Any]] = {}


def get_user_memory(user_id: str) -> Dict[str, Any]:
    """
    Get conversation memory for a user.
    
    Args:
        user_id: The user's ID.
        
    Returns:
        User memory dictionary.
    """
    if user_id not in _memory_store:
        _memory_store[user_id] = {
            "latest_report": None,
            "latest_recommendations": None,
            "diet_preference": "balanced",
            "food_allergies": [],
            "medical_conditions": [],
            "last_updated": None
        }
    return _memory_store[user_id]


def update_user_memory(
    user_id: str,
    report_text: Optional[str] = None,
    recommendations: Optional[Dict] = None,
    diet_preference: Optional[str] = None,
    food_allergies: Optional[List[str]] = None,
    medical_conditions: Optional[List[str]] = None
) -> None:
    """
    Update user conversation memory.
    
    Args:
        user_id: The user's ID.
        report_text: Latest report text.
        recommendations: Latest recommendations.
        diet_preference: User's diet preference.
        food_allergies: List of food allergies.
        medical_conditions: List of medical conditions.
    """
    memory = get_user_memory(user_id)
    
    if report_text is not None:
        memory["latest_report"] = report_text
    if recommendations is not None:
        memory["latest_recommendations"] = recommendations
    if diet_preference is not None:
        memory["diet_preference"] = diet_preference
    if food_allergies is not None:
        memory["food_allergies"] = food_allergies
    if medical_conditions is not None:
        memory["medical_conditions"] = medical_conditions
    
    memory["last_updated"] = datetime.utcnow().isoformat()
    logger.info(f"Updated memory for user {user_id}")


def get_diet_preference(user_id: str) -> str:
    """Get user's diet preference."""
    return get_user_memory(user_id).get("diet_preference", "balanced")


def get_food_allergies(user_id: str) -> List[str]:
    """Get user's food allergies."""
    return get_user_memory(user_id).get("food_allergies", [])


def get_medical_conditions(user_id: str) -> List[str]:
    """Get user's medical conditions."""
    return get_user_memory(user_id).get("medical_conditions", [])


def get_latest_recommendations(user_id: str) -> Optional[Dict]:
    """Get user's latest recommendations."""
    return get_user_memory(user_id).get("latest_recommendations")


def clear_user_memory(user_id: str) -> None:
    """Clear user's conversation memory."""
    if user_id in _memory_store:
        del _memory_store[user_id]
        logger.info(f"Cleared memory for user {user_id}")