"""
AI Prompts and Templates
========================
This module will contain prompt templates for medical report analysis.

When AI is available, this will include:
- Medical analysis prompts
- Nutrition recommendation prompts
- Risk assessment prompts
"""

# Placeholder for future prompt templates
# This file will be populated when AI dependencies are installed

from typing import Dict, Any

# Medical Analysis Prompt Template
MEDICAL_ANALYSIS_PROMPT = """
You are a medical AI assistant. Analyze the following medical report text
and provide a structured analysis including:
- Summary of findings
- Detected conditions
- Abnormal markers
- Foods to avoid
- Recommended foods
- Recommended nutrients
- Warnings
- Lifestyle recommendations
- Risk score (0-100)

Report text:
{report_text}

Return the analysis as a JSON object.
"""

# Nutrition Recommendation Prompt Template
NUTRITION_RECOMMENDATION_PROMPT = """
Based on the following medical conditions and profile, provide
personalized nutrition recommendations:

Conditions: {conditions}
Foods to avoid: {foods_to_avoid}
Recommended foods: {recommended_foods}

Provide specific meal suggestions and nutrient timing advice.
"""

# Risk Assessment Prompt Template
RISK_ASSESSMENT_PROMPT = """
Assess the health risk of the following food items based on
the user's medical conditions:

Food items: {food_items}
Conditions: {conditions}

Return warnings and healthy alternatives.
"""