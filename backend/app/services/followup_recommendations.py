"""
Follow-up Recommendations Service
==================================
Generates follow-up recommendations based on medical analysis.
"""

import logging
from typing import Dict, Any, List, Optional

logger = logging.getLogger("app.services.followup_recommendations")


class FollowupRecommendations:
    """
    Generates follow-up recommendations with XAI explanations.
    """
    
    def generate_followup(
        self,
        conditions: List[str],
        abnormal_markers: List[Dict],
        current_recommendations: Optional[Dict] = None
    ) -> Dict[str, Any]:
        """
        Generate follow-up recommendations.
        
        Args:
            conditions: List of medical conditions.
            abnormal_markers: List of abnormal biomarkers.
            current_recommendations: Current recommendations.
            
        Returns:
            Follow-up recommendations with XAI explanations.
        """
        logger.info(f"Generating follow-up recommendations for conditions: {conditions}")
        
        followup = {
            "next_blood_test": self._get_next_blood_test(conditions, abnormal_markers),
            "doctor_consultation": self._get_doctor_consultation(conditions),
            "lifestyle_changes": self._get_lifestyle_changes(conditions),
            "exercise_recommendation": self._get_exercise_recommendation(conditions),
            "nutrition_changes": self._get_nutrition_changes(conditions)
        }
        
        return followup
    
    def _get_next_blood_test(self, conditions: List[str], abnormal_markers: List[Dict]) -> Dict[str, Any]:
        """Get next blood test recommendation."""
        tests = []
        
        for condition in conditions:
            if "diabetes" in condition.lower():
                tests.append({
                    "test": "HbA1c",
                    "reason": "Monitor long-term blood sugar control",
                    "timeline": "3 months"
                })
                tests.append({
                    "test": "Fasting Glucose",
                    "reason": "Check fasting blood sugar levels",
                    "timeline": "1 month"
                })
            if "hypertension" in condition.lower():
                tests.append({
                    "test": "Blood Pressure Panel",
                    "reason": "Monitor cardiovascular health",
                    "timeline": "2 weeks"
                })
            if "lipid" in condition.lower() or "cholesterol" in condition.lower():
                tests.append({
                    "test": "Lipid Panel",
                    "reason": "Check cholesterol and triglyceride levels",
                    "timeline": "3 months"
                })
            if "anemia" in condition.lower():
                tests.append({
                    "test": "Complete Blood Count",
                    "reason": "Monitor hemoglobin and iron levels",
                    "timeline": "1 month"
                })
        
        if not tests:
            tests.append({
                "test": "Comprehensive Metabolic Panel",
                "reason": "General health screening",
                "timeline": "6 months"
            })
        
        return tests[0] if tests else {"test": "General checkup", "reason": "Routine screening", "timeline": "6 months"}
    
    def _get_doctor_consultation(self, conditions: List[str]) -> Dict[str, Any]:
        """Get doctor consultation recommendation."""
        for condition in conditions:
            if "diabetes" in condition.lower():
                return {
                    "specialist": "Endocrinologist",
                    "reason": "Diabetes management and medication review",
                    "urgency": "Medium"
                }
            if "hypertension" in condition.lower():
                return {
                    "specialist": "Cardiologist",
                    "reason": "Blood pressure management and cardiovascular risk assessment",
                    "urgency": "Medium"
                }
            if "lipid" in condition.lower():
                return {
                    "specialist": "Cardiologist",
                    "reason": "Lipid management and heart health",
                    "urgency": "Low"
                }
            if "anemia" in condition.lower():
                return {
                    "specialist": "Hematologist",
                    "reason": "Iron deficiency evaluation and treatment",
                    "urgency": "Medium"
                }
        
        return {
            "specialist": "Primary Care Physician",
            "reason": "General health review",
            "urgency": "Low"
        }
    
    def _get_lifestyle_changes(self, conditions: List[str]) -> List[Dict[str, Any]]:
        """Get lifestyle change recommendations."""
        changes = []
        
        for condition in conditions:
            if "diabetes" in condition.lower():
                changes.append({
                    "change": "Regular blood sugar monitoring",
                    "reason": "Track glucose response to foods and activities",
                    "expected_benefit": "Better glycemic control"
                })
            if "hypertension" in condition.lower():
                changes.append({
                    "change": "Sodium reduction",
                    "reason": "Limit sodium to under 1500mg daily",
                    "expected_benefit": "Lower blood pressure"
                })
            if "lipid" in condition.lower():
                changes.append({
                    "change": "Increase fiber intake",
                    "reason": "Soluble fiber helps reduce LDL cholesterol",
                    "expected_benefit": "Improved lipid profile"
                })
            if "anemia" in condition.lower():
                changes.append({
                    "change": "Iron absorption optimization",
                    "reason": "Take iron with vitamin C, avoid tea/coffee with meals",
                    "expected_benefit": "Better iron absorption"
                })
        
        if not changes:
            changes.append({
                "change": "Maintain healthy lifestyle",
                "reason": "Preventive health measures",
                "expected_benefit": "Overall wellness"
            })
        
        return changes
    
    def _get_exercise_recommendation(self, conditions: List[str]) -> Dict[str, Any]:
        """Get exercise recommendation."""
        for condition in conditions:
            if "diabetes" in condition.lower():
                return {
                    "type": "Cardio + Resistance",
                    "frequency": "5 days/week",
                    "duration": "30-45 minutes",
                    "reason": "Improves insulin sensitivity and glucose uptake",
                    "medical_benefit": "Better blood sugar control"
                }
            if "hypertension" in condition.lower():
                return {
                    "type": "Aerobic",
                    "frequency": "5 days/week",
                    "duration": "30 minutes",
                    "reason": "Regular cardio helps lower blood pressure",
                    "medical_benefit": "Reduced cardiovascular risk"
                }
            if "lipid" in condition.lower():
                return {
                    "type": "Cardio + Strength",
                    "frequency": "4-5 days/week",
                    "duration": "40 minutes",
                    "reason": "Improves cholesterol ratios",
                    "medical_benefit": "Better lipid profile"
                }
            if "anemia" in condition.lower():
                return {
                    "type": "Light cardio",
                    "frequency": "3 days/week",
                    "duration": "20 minutes",
                    "reason": "Avoid overexertion with low iron",
                    "medical_benefit": "Improved energy without fatigue"
                }
        
        return {
            "type": "Moderate exercise",
            "frequency": "3-4 days/week",
            "duration": "30 minutes",
            "reason": "General health maintenance",
            "medical_benefit": "Overall wellness"
        }
    
    def _get_nutrition_changes(self, conditions: List[str]) -> List[Dict[str, Any]]:
        """Get nutrition change recommendations."""
        changes = []
        
        for condition in conditions:
            if "diabetes" in condition.lower():
                changes.append({
                    "change": "Low glycemic index foods",
                    "reason": "Prevents blood sugar spikes",
                    "expected_benefit": "Stable glucose levels"
                })
            if "hypertension" in condition.lower():
                changes.append({
                    "change": "Potassium-rich foods",
                    "reason": "Helps counteract sodium effects",
                    "expected_benefit": "Lower blood pressure"
                })
            if "lipid" in condition.lower():
                changes.append({
                    "change": "Omega-3 fatty acids",
                    "reason": "Reduces triglycerides and inflammation",
                    "expected_benefit": "Improved cholesterol"
                })
            if "anemia" in condition.lower():
                changes.append({
                    "change": "Iron-rich foods with vitamin C",
                    "reason": "Enhances iron absorption",
                    "expected_benefit": "Increased iron stores"
                })
        
        if not changes:
            changes.append({
                "change": "Balanced diet",
                "reason": "General nutrition",
                "expected_benefit": "Overall health"
            })
        
        return changes