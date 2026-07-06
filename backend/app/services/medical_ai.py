"""
Medical AI Service
==================
Main entry point for AI medical report analysis.
"""

import logging
from typing import Dict, Any

logger = logging.getLogger("app.services.medical_ai")


def analyze_medical_report(report_text: str) -> Dict[str, Any]:
    """
    Analyze medical report text and return structured results.
    
    This is the ONLY public interface into the AI system.
    
    Args:
        report_text: Cleaned text extracted from the medical report.
        
    Returns:
        Structured analysis result with the following keys:
            - summary: str
            - conditions: list[str]
            - abnormal_markers: list[dict]
            - foods_to_avoid: list[str]
            - recommended_foods: list[str]
            - recommended_nutrients: list[str]
            - warnings: list[str]
            - lifestyle: list[str]
            - risk_score: int
    """
    from app.services.provider_factory import get_ai_provider
    
    provider = get_ai_provider()
    return provider.analyze_medical_report(report_text)