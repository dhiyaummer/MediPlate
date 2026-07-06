"""
Meal Planner Service
====================
Generates personalized meal plans based on medical conditions.
"""

import logging
from typing import Dict, Any, List, Optional

logger = logging.getLogger("app.services.meal_planner")


class MealPlanner:
    """
    Generates personalized meal plans with XAI explanations.
    """
    
    def generate_meal_plan(
        self,
        conditions: List[str],
        abnormal_markers: List[Dict],
        diet_preference: str = "balanced",
        allergies: List[str] = None,
        age: Optional[int] = None,
        gender: Optional[str] = None,
        weight: Optional[float] = None,
        height: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Generate a personalized meal plan.
        
        Args:
            conditions: List of medical conditions.
            abnormal_markers: List of abnormal biomarkers.
            diet_preference: User's diet preference.
            allergies: List of food allergies.
            age: User's age.
            gender: User's gender.
            weight: User's weight in kg.
            height: User's height in cm.
            
        Returns:
            Meal plan with XAI explanations.
        """
        logger.info(f"Generating meal plan for conditions: {conditions}")
        
        # Calculate BMR for calorie needs
        bmr = self._calculate_bmr(age, gender, weight, height)
        
        # Generate meals
        breakfast = self._generate_meal("breakfast", conditions, diet_preference, allergies)
        lunch = self._generate_meal("lunch", conditions, diet_preference, allergies)
        dinner = self._generate_meal("dinner", conditions, diet_preference, allergies)
        snacks = self._generate_meal("snacks", conditions, diet_preference, allergies)
        
        return {
            "breakfast": breakfast,
            "lunch": lunch,
            "dinner": dinner,
            "snacks": snacks,
            "hydration": {
                "water_intake_liters": 2.5,
                "reason": "Adequate hydration supports kidney function and nutrient transport.",
                "medical_benefit": "Maintains blood volume and supports metabolic processes."
            },
            "daily_calories": bmr,
            "protein_g": round(bmr * 0.15 / 4),
            "carbs_g": round(bmr * 0.50 / 4),
            "fat_g": round(bmr * 0.35 / 9)
        }
    
    def _calculate_bmr(self, age: int, gender: str, weight: float, height: float) -> int:
        """Calculate Basal Metabolic Rate using Mifflin-St Jeor equation."""
        if not all([age, gender, weight, height]):
            return 2000  # Default
        
        if gender.lower() == "male":
            bmr = 10 * weight + 6.25 * height - 5 * age + 5
        else:
            bmr = 10 * weight + 6.25 * height - 5 * age - 161
        
        # Add activity factor (1.2 for sedentary)
        return int(bmr * 1.2)
    
    def _generate_meal(
        self,
        meal_type: str,
        conditions: List[str],
        diet_preference: str,
        allergies: List[str] = None
    ) -> Dict[str, Any]:
        """Generate a single meal with XAI explanation."""
        allergies = allergies or []
        
        # Get base meal
        meal_options = {
            "breakfast": {
                "diabetes": {
                    "name": "Overnight oats with chia seeds and berries",
                    "calories": 350,
                    "protein": 12,
                    "carbs": 45,
                    "fat": 10
                },
                "hypertension": {
                    "name": "Oatmeal with banana and cinnamon",
                    "calories": 320,
                    "protein": 8,
                    "carbs": 55,
                    "fat": 6
                },
                "lipid": {
                    "name": "Greek yogurt with walnuts and berries",
                    "calories": 300,
                    "protein": 15,
                    "carbs": 20,
                    "fat": 18
                },
                "anemia": {
                    "name": "Iron-fortified cereal with spinach smoothie",
                    "calories": 380,
                    "protein": 15,
                    "carbs": 50,
                    "fat": 8
                },
                "default": {
                    "name": "Whole grain toast with avocado and eggs",
                    "calories": 400,
                    "protein": 15,
                    "carbs": 30,
                    "fat": 22
                }
            },
            "lunch": {
                "diabetes": {
                    "name": "Quinoa salad with grilled chicken and vegetables",
                    "calories": 450,
                    "protein": 30,
                    "carbs": 40,
                    "fat": 15
                },
                "hypertension": {
                    "name": "Beetroot and spinach salad with olive oil",
                    "calories": 320,
                    "protein": 10,
                    "carbs": 25,
                    "fat": 20
                },
                "lipid": {
                    "name": "Grilled salmon with steamed broccoli",
                    "calories": 420,
                    "protein": 35,
                    "carbs": 15,
                    "fat": 25
                },
                "anemia": {
                    "name": "Lentil soup with iron-rich vegetables",
                    "calories": 380,
                    "protein": 20,
                    "carbs": 45,
                    "fat": 8
                },
                "default": {
                    "name": "Grilled chicken with quinoa and vegetables",
                    "calories": 450,
                    "protein": 30,
                    "carbs": 35,
                    "fat": 18
                }
            },
            "dinner": {
                "diabetes": {
                    "name": "Baked salmon with roasted vegetables and barley",
                    "calories": 480,
                    "protein": 35,
                    "carbs": 30,
                    "fat": 22
                },
                "hypertension": {
                    "name": "Garlic-herb chicken with sweet potato",
                    "calories": 420,
                    "protein": 30,
                    "carbs": 35,
                    "fat": 15
                },
                "lipid": {
                    "name": "Baked cod with avocado and kale salad",
                    "calories": 380,
                    "protein": 30,
                    "carbs": 20,
                    "fat": 20
                },
                "anemia": {
                    "name": "Tofu stir-fry with iron-rich vegetables",
                    "calories": 400,
                    "protein": 25,
                    "carbs": 30,
                    "fat": 18
                },
                "default": {
                    "name": "Grilled fish with brown rice and vegetables",
                    "calories": 450,
                    "protein": 30,
                    "carbs": 35,
                    "fat": 18
                }
            },
            "snacks": {
                "diabetes": {
                    "name": "Apple slices with almond butter",
                    "calories": 150,
                    "protein": 4,
                    "carbs": 15,
                    "fat": 8
                },
                "hypertension": {
                    "name": "Celery sticks with hummus",
                    "calories": 100,
                    "protein": 3,
                    "carbs": 10,
                    "fat": 5
                },
                "lipid": {
                    "name": "Handful of walnuts",
                    "calories": 180,
                    "protein": 4,
                    "carbs": 4,
                    "fat": 16
                },
                "anemia": {
                    "name": "Spinach and lentil salad",
                    "calories": 120,
                    "protein": 6,
                    "carbs": 12,
                    "fat": 4
                },
                "default": {
                    "name": "Mixed nuts and dried fruit",
                    "calories": 150,
                    "protein": 4,
                    "carbs": 10,
                    "fat": 10
                }
            }
        }
        
        # Select appropriate meal
        meal_data = None
        for condition in conditions:
            if condition.lower() in meal_options[meal_type]:
                meal_data = meal_options[meal_type][condition.lower()]
                break
        
        if meal_data is None:
            meal_data = meal_options[meal_type]["default"]
        
        return {
            "name": meal_data["name"],
            "calories": meal_data["calories"],
            "protein": meal_data["protein"],
            "carbohydrates": meal_data["carbs"],
            "fat": meal_data["fat"],
            "reason": self._get_meal_reason(meal_data["name"], conditions),
            "medical_benefit": self._get_meal_benefit(meal_data["name"], conditions)
        }
    
    def _get_meal_reason(self, meal_name: str, conditions: List[str]) -> str:
        """Get reason for meal recommendation."""
        reasons = {
            "Overnight oats with chia seeds and berries": "High fiber content helps stabilize blood sugar and provides sustained energy.",
            "Oatmeal with banana and cinnamon": "Soluble fiber and potassium support blood pressure regulation.",
            "Greek yogurt with walnuts and berries": "Omega-3 fatty acids and protein support heart health.",
            "Iron-fortified cereal with spinach smoothie": "Iron and vitamin C enhance absorption for anemia management.",
            "Whole grain toast with avocado and eggs": "Balanced macronutrients with healthy fats and protein.",
            "Quinoa salad with grilled chicken and vegetables": "Low glycemic index with lean protein for diabetes.",
            "Beetroot and spinach salad with olive oil": "Nitrates and potassium support vascular health.",
            "Grilled salmon with steamed broccoli": "Omega-3s and fiber support lipid profile improvement.",
            "Lentil soup with iron-rich vegetables": "Plant-based iron with vitamin C for absorption.",
            "Grilled chicken with quinoa and vegetables": "Lean protein with complex carbohydrates.",
            "Baked salmon with roasted vegetables and barley": "Anti-inflammatory omega-3s with fiber.",
            "Garlic-herb chicken with sweet potato": "Natural ACE inhibitors with complex carbs.",
            "Baked cod with avocado and kale salad": "Lean protein with monounsaturated fats.",
            "Tofu stir-fry with iron-rich vegetables": "Plant protein with iron for anemia.",
            "Grilled fish with brown rice and vegetables": "Heart-healthy protein with fiber.",
            "Apple slices with almond butter": "Fiber with healthy fats for stable glucose.",
            "Celery sticks with hummus": "Low sodium with plant protein.",
            "Handful of walnuts": "Omega-3s for cardiovascular support.",
            "Spinach and lentil salad": "Iron-rich combination for anemia.",
            "Mixed nuts and dried fruit": "Balanced healthy fats and natural sugars."
        }
        return reasons.get(meal_name, f"Supports {', '.join(conditions)} management.")
    
    def _get_meal_benefit(self, meal_name: str, conditions: List[str]) -> str:
        """Get expected medical benefit."""
        benefits = {
            "Overnight oats with chia seeds and berries": "Improved glycemic control and sustained energy throughout morning.",
            "Oatmeal with banana and cinnamon": "Reduced blood pressure and improved endothelial function.",
            "Greek yogurt with walnuts and berries": "Improved cholesterol ratios and reduced inflammation.",
            "Iron-fortified cereal with spinach smoothie": "Increased iron stores and reduced fatigue.",
            "Whole grain toast with avocado and eggs": "Balanced nutrition for overall wellness.",
            "Quinoa salad with grilled chicken and vegetables": "Stable blood sugar and improved insulin sensitivity.",
            "Beetroot and spinach salad with olive oil": "Lower blood pressure and improved circulation.",
            "Grilled salmon with steamed broccoli": "Reduced triglycerides and improved lipid profile.",
            "Lentil soup with iron-rich vegetables": "Improved iron levels and digestive health.",
            "Grilled chicken with quinoa and vegetables": "Sustained energy and muscle maintenance.",
            "Baked salmon with roasted vegetables and barley": "Reduced inflammation and improved heart health.",
            "Garlic-herb chicken with sweet potato": "Natural blood pressure reduction.",
            "Baked cod with avocado and kale salad": "Improved cholesterol and nutrient density.",
            "Tofu stir-fry with iron-rich vegetables": "Plant protein without saturated fat.",
            "Grilled fish with brown rice and vegetables": "Heart-healthy meal with balanced macros.",
            "Apple slices with almond butter": "Stable glucose without spikes.",
            "Celery sticks with hummus": "Hydration and plant protein.",
            "Handful of walnuts": "Cardiovascular protection and brain health.",
            "Spinach and lentil salad": "Iron replenishment and sustained energy.",
            "Mixed nuts and dried fruit": "Healthy snacking with natural energy."
        }
        return benefits.get(meal_name, f"Support for {', '.join(conditions)} management.")