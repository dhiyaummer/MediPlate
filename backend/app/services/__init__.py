"""
Services Module
===============
AI services for MediPlate AI.
"""

from app.services.medical_ai import analyze_medical_report
from app.services.mock_ai_provider import MockAIProvider
from app.services.crew_ai_provider import CrewAIRAGProvider
from app.services.provider_factory import get_ai_provider
from app.services.meal_planner import MealPlanner
from app.services.health_goals import HealthGoalsGenerator
from app.services.followup_recommendations import FollowupRecommendations
from app.services.feedback_service import record_feedback, get_user_feedback
from app.services.conversation_memory import get_user_memory, update_user_memory
from app.services.ai_metrics import AIMetrics, get_metrics_summary

__all__ = [
    "analyze_medical_report",
    "MockAIProvider",
    "CrewAIRAGProvider",
    "get_ai_provider",
    "MealPlanner",
    "HealthGoalsGenerator",
    "FollowupRecommendations",
    "record_feedback",
    "get_user_feedback",
    "get_user_memory",
    "update_user_memory",
    "AIMetrics",
    "get_metrics_summary"
]