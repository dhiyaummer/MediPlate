"""
Health Goals Service
====================
Generates personalized health goals based on user profile.
"""

import logging
from typing import Dict, Any, List, Optional

logger = logging.getLogger("app.services.health_goals")


class HealthGoalsGenerator:
    """
    Generates personalized health goals with XAI explanations.
    """
    
    def generate_goals(
        self,
        conditions: List[str],
        abnormal_markers: List[Dict],
        age: Optional[int] = None,
        gender: Optional[str] = None,
        weight: Optional[float] = None,
        height: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Generate personalized health goals.
        
        Args:
            conditions: List of medical conditions.
            abnormal_markers: List of abnormal biomarkers.
            age: User's age.
            gender: User's gender.
            weight: User's weight in kg.
            height: User's height in cm.
            
        Returns:
            Health goals with XAI explanations.
        """
        logger.info(f"Generating health goals for conditions: {conditions}")
        
        bmi = self._calculate_bmi(weight, height)
        
        goals = {
            "target_weight": self._get_target_weight(weight, conditions, bmi),
            "target_bmi": self._get_target_bmi(conditions, bmi),
            "daily_calories": self._get_daily_calories(weight, height, age, gender, conditions),
            "protein_intake_g": self._get_protein_intake(weight, conditions),
            "water_intake_liters": 2.5,
            "walking_goal_km": self._get_walking_goal(conditions),
            "exercise_goal": self._get_exercise_goal(conditions)
        }
        
        return goals
    
    def _calculate_bmi(self, weight: float, height: float) -> Optional[float]:
        """Calculate BMI."""
        if weight and height:
            return round(weight / ((height / 100) ** 2), 1)
        return None
    
    def _get_target_weight(self, current_weight: float, conditions: List[str], bmi: float) -> Optional[float]:
        """Get target weight based on conditions."""
        if not current_weight:
            return None
        
        for condition in conditions:
            if "diabetes" in condition.lower() or "obesity" in condition.lower():
                # Aim for 5-10% weight loss
                return round(current_weight * 0.9, 1)
        
        return current_weight
    
    def _get_target_bmi(self, conditions: List[str], current_bmi: float) -> Optional[float]:
        """Get target BMI based on conditions."""
        if not current_bmi:
            return 22.0
        
        for condition in conditions:
            if "diabetes" in condition.lower() or "hypertension" in condition.lower():
                if current_bmi > 25:
                    return 22.0
        
        return 22.0
    
    def _get_daily_calories(self, weight: float, height: float, age: int, gender: str, conditions: List[str]) -> int:
        """Get daily calorie target."""
        # Calculate BMR
        if all([weight, height, age, gender]):
            if gender.lower() == "male":
                bmr = 10 * weight + 6.25 * height - 5 * age + 5
            else:
                bmr = 10 * weight + 6.25 * height - 5 * age - 161
            
            # Adjust for weight loss if needed
            for condition in conditions:
                if "diabetes" in condition.lower() or "obesity" in condition.lower():
                    return int(bmr * 1.0)  # Slight deficit
            
            return int(bmr * 1.2)
        
        return 2000
    
    def _get_protein_intake(self, weight: float, conditions: List[str]) -> int:
        """Get protein intake target."""
        if not weight:
            return 60
        
        # 1.2-1.6g per kg for medical conditions
        for condition in conditions:
            if "diabetes" in condition.lower() or "hypertension" in condition.lower():
                return int(weight * 1.4)
        
        return int(weight * 1.2)
    
    def _get_walking_goal(self, conditions: List[str]) -> float:
        """Get daily walking goal in km."""
        for condition in conditions:
            if "diabetes" in condition.lower():
                return 5.0
            if "hypertension" in condition.lower() or "lipid" in condition.lower():
                return 4.0
            if "anemia" in condition.lower():
                return 2.5
        
        return 3.0
    
    def _get_exercise_goal(self, conditions: List[str]) -> str:
        """Get exercise recommendation."""
        for condition in conditions:
            if "diabetes" in condition.lower():
                return "150 minutes moderate cardio + 2x resistance training weekly"
            if "hypertension" in condition.lower():
                return "150 minutes moderate cardio weekly"
            if "lipid" in condition.lower():
                return "150-300 minutes moderate cardio weekly"
            if "anemia" in condition.lower():
                return "Light exercise 3x weekly, avoid overexertion"
        
        return "150 minutes moderate exercise weekly"