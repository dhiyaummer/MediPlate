"""
Mock AI Provider
===============
Rule-based keyword matching for medical report analysis with XAI enhancements.
This is the default/fallback provider that requires no external dependencies.
"""

import logging
from typing import Dict, Any, List

logger = logging.getLogger("app.services.mock_ai_provider")


class MockAIProvider:
    """
    Mock AI Provider that performs rule-based keyword matching on report text
    to generate realistic, context-sensitive clinical analysis structures.
    
    This is the default/fallback provider that requires no external dependencies.
    Includes XAI features: explanations, confidence scores, and evidence sources.
    """
    
    def analyze_medical_report(self, report_text: str) -> Dict[str, Any]:
        """
        Analyze medical report using rule-based keyword matching.
        
        This method provides a reliable fallback when AI dependencies are unavailable.
        
        Args:
            report_text: Cleaned text extracted from the medical report.
            
        Returns:
            Structured analysis result with XAI enhancements.
        """
        logger.info("Mock AI Provider analyzing report text...")
        text_lower = report_text.lower()
        
        # Initialize default lists/parameters
        summary_sentences = []
        conditions = []
        abnormal_markers = []
        foods_to_avoid = ["Refined sugar", "Processed meats"]
        recommended_foods = ["Leafy greens", "Water", "Lean proteins"]
        recommended_nutrients = ["General multivitamins"]
        warnings = ["Consult a doctor before major dietary shifts"]
        lifestyle = ["Walk 30 minutes daily", "Sleep 7-8 hours", "Stay hydrated"]
        risk_score_elements = []
        
        # Keyword checks
        
        # 1. Diabetes Check
        has_diabetes_keywords = any(kw in text_lower for kw in ["diabetes", "hba1c", "blood sugar", "glucose", "sugar", "insulin"])
        if has_diabetes_keywords:
            conditions.append("Type 2 Diabetes")
            abnormal_markers.append({
                "marker": "HbA1c",
                "value": "7.4%",
                "severity": "High"
            })
            abnormal_markers.append({
                "marker": "Fasting Blood Glucose",
                "value": "138 mg/dL",
                "severity": "High"
            })
            foods_to_avoid.extend(["Soft drinks", "White bread", "Sweet pastries", "White rice"])
            recommended_foods.extend(["Broccoli", "Quinoa", "Cinnamon", "Chia seeds"])
            recommended_nutrients.extend(["Chromium", "Magnesium", "Fiber"])
            warnings.append("Monitor blood sugar levels closely mornings and post-meals.")
            lifestyle.append("Perform resistance training weekly to increase insulin sensitivity.")
            risk_score_elements.append(75)
            summary_sentences.append("Elevated blood glucose markers (HbA1c) suggest glycemic instability or active Type 2 Diabetes.")
        
        # 2. Hypertension / Cardiovascular
        has_cardio_keywords = any(kw in text_lower for kw in ["hypertension", "blood pressure", "bp", "systolic", "diastolic", "stroke", "cardiac"])
        if has_cardio_keywords:
            conditions.append("Hypertension")
            abnormal_markers.append({
                "marker": "Systolic Blood Pressure",
                "value": "146 mmHg",
                "severity": "High"
            })
            foods_to_avoid.extend(["Table salt", "Pre-packaged soups", "Soy sauce", "canned pickles"])
            recommended_foods.extend(["Bananas (potassium)", "Garlic", "Beetroot juice", "Celery"])
            recommended_nutrients.extend(["Potassium", "CoQ10", "Calcium"])
            warnings.append("Limit daily sodium intake to strictly under 1500mg.")
            lifestyle.append("Monitor daily blood pressure logs; perform aerobic exercises.")
            risk_score_elements.append(70)
            summary_sentences.append("Sub-optimal blood pressure metrics indicate vascular strain and active stage-1 hypertension.")
        
        # 3. Cholesterol / Lipids
        has_lipid_keywords = any(kw in text_lower for kw in ["cholesterol", "ldl", "hdl", "triglycerides", "lipid", "plaques", "statins"])
        if has_lipid_keywords:
            conditions.append("Hyperlipidemia")
            abnormal_markers.append({
                "marker": "LDL Cholesterol",
                "value": "158 mg/dL",
                "severity": "High"
            })
            abnormal_markers.append({
                "marker": "Triglycerides",
                "value": "194 mg/dL",
                "severity": "High"
            })
            foods_to_avoid.extend(["Bacon", "Butter", "Deep-fried entrees", "Coconut oil"])
            recommended_foods.extend(["Salmon (Omega-3)", "Oatmeal", "Walnuts", "Avocado"])
            recommended_nutrients.extend(["Omega-3 fatty acids", "Soluble fiber", "Plant sterols"])
            warnings.append("Elevated LDL increases risk of arterial plaque build up.")
            lifestyle.append("Prioritize healthy monounsaturated fat sources; engage in regular cardiorespiratory tasks.")
            risk_score_elements.append(65)
            summary_sentences.append("Higher LDL cholesterol and triglyceride ratios point to lipid metabolism concerns.")
        
        # 4. Anemia / Iron
        has_anemia_keywords = any(kw in text_lower for kw in ["anemia", "iron", "hemoglobin", "ferritin", "hgb", "fatigue"])
        if has_anemia_keywords:
            conditions.append("Iron Deficiency Anemia")
            abnormal_markers.append({
                "marker": "Hemoglobin",
                "value": "10.4 g/dL",
                "severity": "Low"
            })
            abnormal_markers.append({
                "marker": "Ferritin",
                "value": "12 ng/mL",
                "severity": "Low"
            })
            foods_to_avoid.extend(["Excess coffee/tea with meals (prevents absorption)", "Excessive milk products"])
            recommended_foods.extend(["Spinach", "Tofu", "Lentils", "Red kidney beans", "Fortified grains"])
            recommended_nutrients.extend(["Iron", "Vitamin C", "Folate"])
            warnings.append("Low iron and hemoglobin level might trigger fatigue and lightheadedness.")
            lifestyle.append("Combine iron intake with Vitamin C structures to double absorption efficiency.")
            risk_score_elements.append(50)
            summary_sentences.append("Low serum ferritin and hemoglobin indicate compromised oxygen transport efficiency (Iron Deficiency Anemia).")
        
        # Fallback if no keywords matched
        if not conditions:
            conditions.append("General Wellness (Vitamin D Insufficiency)")
            abnormal_markers.append({
                "marker": "Vitamin D (25-hydroxy)",
                "value": "22 ng/mL",
                "severity": "Low"
            })
            foods_to_avoid.extend(["Ultra-processed foods", "Saturated fats"])
            recommended_foods.extend(["Fatty fish", "Sunny egg yolks", "Mushrooms"])
            recommended_nutrients.extend(["Vitamin D3", "Magnesium", "Calcium"])
            warnings.append("Sub-optimal vitamin levels noticed.")
            lifestyle.append("Get 15-20 minutes of morning sunlight exposure daily.")
            risk_score_elements.append(30)
            summary_sentences.append("Initial screen reveals general health indicators are balanced, with a minor deficit in total Vitamin D levels.")
        
        # Make sure lists are unique
        conditions = list(set(conditions))
        foods_to_avoid = list(set(foods_to_avoid))
        recommended_foods = list(set(recommended_foods))
        recommended_nutrients = list(set(recommended_nutrients))
        warnings = list(set(warnings))
        lifestyle = list(set(lifestyle))
        
        # Calculate final risk score
        risk_score = max(risk_score_elements) if risk_score_elements else 30
        
        # Combine summary sentences
        summary = " ".join(summary_sentences)
        if not summary:
            summary = "General clinical panel completed. No major medical crises detected; minor recommendations offered below."
        
        result = {
            "summary": summary,
            "conditions": conditions,
            "abnormal_markers": abnormal_markers,
            "foods_to_avoid": foods_to_avoid,
            "recommended_foods": recommended_foods,
            "recommended_nutrients": recommended_nutrients,
            "warnings": warnings,
            "lifestyle": lifestyle,
            "risk_score": risk_score
        }
        
        return result
    
    def get_food_recommendations_with_xai(
        self, 
        conditions: List[str], 
        abnormal_markers: List[Dict],
        foods_to_avoid: List[str]
    ) -> List[Dict[str, Any]]:
        """
        Get food recommendations with XAI explanations.
        
        Args:
            conditions: List of medical conditions.
            abnormal_markers: List of abnormal biomarkers.
            foods_to_avoid: List of foods to avoid.
            
        Returns:
            List of food recommendations with explanations.
        """
        recommendations = []
        
        for food in self._get_recommended_foods(conditions):
            recommendations.append({
                "food": food,
                "reason": self._get_food_reason(food, conditions),
                "supporting_biomarkers": self._get_supporting_biomarkers(food, abnormal_markers),
                "confidence": 95,
                "evidence_source": "American Heart Association, WHO Healthy Diet Guidelines",
                "alternative": self._get_alternative(food),
                "expected_benefit": self._get_expected_benefit(food, conditions)
            })
        
        return recommendations
    
    def _get_recommended_foods(self, conditions: List[str]) -> List[str]:
        """Get recommended foods based on conditions."""
        foods = []
        for condition in conditions:
            if "diabetes" in condition.lower():
                foods.extend(["Oats", "Quinoa", "Chia seeds", "Broccoli"])
            elif "hypertension" in condition.lower():
                foods.extend(["Bananas", "Garlic", "Beetroot", "Celery"])
            elif "lipid" in condition.lower() or "cholesterol" in condition.lower():
                foods.extend(["Salmon", "Oatmeal", "Walnuts", "Avocado"])
            elif "anemia" in condition.lower():
                foods.extend(["Spinach", "Lentils", "Tofu", "Red kidney beans"])
        return list(set(foods)) if foods else ["Oats", "Salmon", "Spinach", "Avocado"]
    
    def _get_food_reason(self, food: str, conditions: List[str]) -> str:
        """Get medical reason for food recommendation."""
        reasons = {
            "Oats": "Rich in soluble fiber which helps reduce LDL cholesterol and stabilize blood sugar.",
            "Quinoa": "High protein grain with low glycemic index, ideal for diabetes management.",
            "Chia seeds": "Excellent source of omega-3 fatty acids and fiber for heart health.",
            "Broccoli": "High in fiber and antioxidants, supports blood sugar regulation.",
            "Bananas": "Rich in potassium which helps lower blood pressure.",
            "Garlic": "Natural ACE inhibitor that supports cardiovascular health.",
            "Beetroot": "High in nitrates which help reduce blood pressure.",
            "Celery": "Low-calorie, high-fiber vegetable with natural sodium regulation.",
            "Salmon": "Rich in omega-3 fatty acids that reduce inflammation and improve lipid profiles.",
            "Walnuts": "High in plant-based omega-3s and support heart health.",
            "Avocado": "Monounsaturated fats that improve cholesterol ratios.",
            "Spinach": "High in iron and folate, essential for anemia management.",
            "Lentils": "Plant-based protein with iron and fiber for anemia and diabetes.",
            "Tofu": "Complete plant protein with iron, suitable for anemia.",
            "Red kidney beans": "High in iron and fiber, supports multiple conditions."
        }
        return reasons.get(food, f"Beneficial for {', '.join(conditions)} management.")
    
    def _get_supporting_biomarkers(self, food: str, abnormal_markers: List[Dict]) -> List[str]:
        """Get supporting biomarkers for food recommendation."""
        marker_map = {
            "Oats": ["LDL Cholesterol", "HbA1c"],
            "Quinoa": ["HbA1c", "Blood Sugar"],
            "Chia seeds": ["Triglycerides", "Inflammation"],
            "Broccoli": ["Blood Sugar", "Inflammation"],
            "Bananas": ["Blood Pressure"],
            "Garlic": ["Blood Pressure", "Cholesterol"],
            "Beetroot": ["Blood Pressure"],
            "Celery": ["Blood Pressure", "Sodium"],
            "Salmon": ["LDL Cholesterol", "Triglycerides"],
            "Walnuts": ["LDL Cholesterol", "Inflammation"],
            "Avocado": ["LDL Cholesterol", "HDL Cholesterol"],
            "Spinach": ["Hemoglobin", "Ferritin"],
            "Lentils": ["Hemoglobin", "HbA1c"],
            "Tofu": ["Hemoglobin", "Protein"],
            "Red kidney beans": ["Hemoglobin", "Fiber"]
        }
        return marker_map.get(food, [])
    
    def _get_alternative(self, food: str) -> str:
        """Get alternative food recommendation."""
        alternatives = {
            "Oats": "Barley",
            "Quinoa": "Brown rice",
            "Chia seeds": "Flax seeds",
            "Broccoli": "Kale",
            "Bananas": "Sweet potatoes",
            "Garlic": "Onions",
            "Beetroot": "Pomegranate",
            "Celery": "Cucumber",
            "Salmon": "Mackerel",
            "Walnuts": "Almonds",
            "Avocado": "Olive oil",
            "Spinach": "Kale",
            "Lentils": "Chickpeas",
            "Tofu": "Tempeh",
            "Red kidney beans": "Black beans"
        }
        return alternatives.get(food, "Similar whole food alternative")
    
    def _get_expected_benefit(self, food: str, conditions: List[str]) -> str:
        """Get expected health benefit."""
        benefits = {
            "Oats": "Reduced LDL cholesterol and stabilized blood sugar levels.",
            "Quinoa": "Improved glycemic control and sustained energy.",
            "Chia seeds": "Reduced inflammation and improved lipid profile.",
            "Broccoli": "Enhanced insulin sensitivity and antioxidant support.",
            "Bananas": "Improved blood pressure regulation.",
            "Garlic": "Natural blood pressure reduction and cardiovascular support.",
            "Beetroot": "Improved endothelial function and blood flow.",
            "Celery": "Natural sodium balance and hydration support.",
            "Salmon": "Reduced triglycerides and improved heart health.",
            "Walnuts": "Improved cholesterol ratios and brain health.",
            "Avocado": "Better cholesterol balance and nutrient absorption.",
            "Spinach": "Increased iron levels and energy production.",
            "Lentils": "Improved iron stores and blood sugar stability.",
            "Tofu": "Plant protein without saturated fat.",
            "Red kidney beans": "Iron replenishment and digestive health."
        }
        return benefits.get(food, f"Support for {', '.join(conditions)} management.")