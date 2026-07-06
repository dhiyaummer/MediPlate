"""
Prompt Templates Module
======================
Stores all prompt templates for the AI system with XAI enhancements.
"""

from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import JsonOutputParser

# Medical Analysis Prompt with XAI
MEDICAL_ANALYSIS_PROMPT = """
You are a medical AI assistant. Analyze the following medical report text
and provide a structured analysis including:
- Summary of findings
- Detected conditions
- Abnormal lab markers
- Foods to avoid
- Recommended foods
- Recommended nutrients
- Warnings
- Lifestyle recommendations
- Risk score (0-100)

Report text:
{report_text}

Context from medical knowledge base:
{context}

Return the analysis as a JSON object with the following structure:
{{
    "summary": "string",
    "conditions": ["string"],
    "abnormal_markers": [{{"marker": "string", "value": "string", "severity": "string"}}],
    "foods_to_avoid": ["string"],
    "recommended_foods": ["string"],
    "recommended_nutrients": ["string"],
    "warnings": ["string"],
    "lifestyle": ["string"],
    "risk_score": 0
}}
"""

# Enhanced Food Recommendation Prompt with XAI
FOOD_RECOMMENDATION_PROMPT = """
Based on the user's medical conditions, provide detailed food recommendations.

Conditions: {conditions}
Abnormal markers: {abnormal_markers}
Foods to avoid: {foods_to_avoid}

For each recommended food, provide:
- Food name
- Reason (medical explanation)
- Supporting biomarkers
- Confidence score (0-100)
- Evidence source
- Alternative recommendation
- Expected health benefit

Return as JSON array.
"""

# Enhanced Food Risk Assessment Prompt
FOOD_RISK_PROMPT = """
Assess the health risk of the following food item based on
the user's medical conditions:

Food item: {food_name}
Conditions: {conditions}
Abnormal markers: {abnormal_markers}

Return JSON with:
- status: "Recommended", "Safe", "Moderate", "Risky", or "Very Risky"
- risk_score: 0-100
- reason: medical explanation
- medical_impact: short term impact
- long_term_impact: long term impact
- recommended_alternative: alternative food
- confidence: 0-100
- nutrition_summary: calories, protein, fat, carbs, sodium, fiber
"""

# Enhanced Restaurant Evaluation Prompt
RESTAURANT_EVALUATION_PROMPT = """
Evaluate the following restaurant menu items based on the user's
medical profile and dietary preferences:

Menu items: {menu_items}
Conditions: {conditions}
Diet preference: {diet_preference}
Allergies: {allergies}

For each item, provide:
- Item name
- Health score (0-100)
- Nutrition score (0-100)
- Calories, protein, fat, carbohydrates, sodium, fiber
- Reason
- Alternative dish
- Serving recommendation

Return as JSON array.
"""

# Meal Planner Prompt
MEAL_PLANNER_PROMPT = """
Generate a personalized meal plan for the user.

Conditions: {conditions}
Abnormal markers: {abnormal_markers}
Diet preference: {diet_preference}
Allergies: {allergies}
Age: {age}
Gender: {gender}
Weight: {weight}
Height: {height}

Generate:
- Breakfast
- Lunch
- Dinner
- Snacks
- Hydration

For each meal include:
- Meal name
- Calories
- Protein, carbohydrates, fat
- Reason
- Medical benefit

Return as JSON.
"""

# Health Goals Prompt
HEALTH_GOALS_PROMPT = """
Generate personalized health goals based on user profile.

Conditions: {conditions}
Abnormal markers: {abnormal_markers}
Age: {age}
Gender: {gender}
Weight: {weight}
Height: {height}
BMI: {bmi}

Generate:
- Target weight
- Target BMI
- Daily calories
- Protein intake
- Water intake
- Walking goal
- Exercise goal

Return as JSON.
"""

# Follow-up Recommendations Prompt
FOLLOWUP_PROMPT = """
Generate follow-up recommendations based on the user's latest report.

Conditions: {conditions}
Abnormal markers: {abnormal_markers}
Current recommendations: {current_recommendations}

Generate:
- Next blood test suggestion
- Doctor consultation suggestion
- Lifestyle changes
- Exercise recommendation
- Nutrition changes

Return as JSON.
"""

# Create prompt templates
medical_analysis_template = PromptTemplate(
    template=MEDICAL_ANALYSIS_PROMPT,
    input_variables=["report_text", "context"]
)

food_recommendation_template = PromptTemplate(
    template=FOOD_RECOMMENDATION_PROMPT,
    input_variables=["conditions", "abnormal_markers", "foods_to_avoid"]
)

food_risk_template = PromptTemplate(
    template=FOOD_RISK_PROMPT,
    input_variables=["food_name", "conditions", "abnormal_markers"]
)

restaurant_template = PromptTemplate(
    template=RESTAURANT_EVALUATION_PROMPT,
    input_variables=["menu_items", "conditions", "diet_preference", "allergies"]
)

meal_planner_template = PromptTemplate(
    template=MEAL_PLANNER_PROMPT,
    input_variables=["conditions", "abnormal_markers", "diet_preference", "allergies", "age", "gender", "weight", "height"]
)

health_goals_template = PromptTemplate(
    template=HEALTH_GOALS_PROMPT,
    input_variables=["conditions", "abnormal_markers", "age", "gender", "weight", "height", "bmi"]
)

followup_template = PromptTemplate(
    template=FOLLOWUP_PROMPT,
    input_variables=["conditions", "abnormal_markers", "current_recommendations"]
)

# JSON parser
json_parser = JsonOutputParser()