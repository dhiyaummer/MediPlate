"""
Feedback Service Module
=======================
Handles user feedback on recommendations for learning.
"""

import logging
from typing import Dict, Any, Optional, List
from datetime import datetime

logger = logging.getLogger("app.services.feedback_service")

# In-memory feedback store (in production, use database)
_feedback_store: List[Dict[str, Any]] = []


def record_feedback(
    user_id: str,
    recommendation_id: str,
    feedback_type: str,  # "helpful", "not_helpful", "liked", "disliked"
    feedback_text: Optional[str] = None
) -> None:
    """
    Record user feedback on a recommendation.
    
    Args:
        user_id: The user's ID.
        recommendation_id: ID of the recommendation.
        feedback_type: Type of feedback.
        feedback_text: Optional text feedback.
    """
    feedback = {
        "user_id": user_id,
        "recommendation_id": recommendation_id,
        "feedback_type": feedback_type,
        "feedback_text": feedback_text,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    _feedback_store.append(feedback)
    logger.info(f"Recorded feedback: {feedback_type} for {recommendation_id}")


def get_user_feedback(user_id: str) -> List[Dict[str, Any]]:
    """
    Get all feedback for a user.
    
    Args:
        user_id: The user's ID.
        
    Returns:
        List of feedback entries.
    """
    return [f for f in _feedback_store if f["user_id"] == user_id]


def get_feedback_stats() -> Dict[str, int]:
    """
    Get overall feedback statistics.
    
    Returns:
        Dictionary with feedback counts.
    """
    stats = {
        "helpful": 0,
        "not_helpful": 0,
        "liked": 0,
        "disliked": 0,
        "total": len(_feedback_store)
    }
    
    for feedback in _feedback_store:
        feedback_type = feedback.get("feedback_type")
        if feedback_type in stats:
            stats[feedback_type] += 1
    
    return stats


def get_feedback_for_prompt(user_id: str) -> str:
    """
    Get user feedback summary for prompt construction.
    
    Args:
        user_id: The user's ID.
        
    Returns:
        Feedback summary string.
    """
    user_feedback = get_user_feedback(user_id)
    
    if not user_feedback:
        return ""
    
    liked_foods = []
    disliked_foods = []
    
    for f in user_feedback:
        if f["feedback_type"] == "liked":
            liked_foods.append(f["recommendation_id"])
        elif f["feedback_type"] == "disliked":
            disliked_foods.append(f["recommendation_id"])
    
    summary = f"User preferences: Likes {liked_foods}, Dislikes {disliked_foods}"
    return summary


def clear_feedback() -> None:
    """Clear all feedback (for testing)."""
    global _feedback_store
    _feedback_store = []
    logger.info("Cleared all feedback")