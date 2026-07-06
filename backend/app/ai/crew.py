"""
CrewAI Agent Definitions
========================
This module contains CrewAI agent definitions for medical report analysis.

Agents:
- Medical Analysis Agent: Detects diseases and abnormal biomarkers
- Nutrition Agent: Recommends foods and nutrients
- Food Risk Agent: Assesses food risk levels
- Restaurant Agent: Evaluates restaurant menu items
"""

import os
import logging
from typing import Dict, Any, Optional

logger = logging.getLogger("app.ai.crew")


class MedicalAnalysisCrew:
    """
    CrewAI crew for medical report analysis.
    
    This class orchestrates multiple agents to analyze medical reports
    and provide comprehensive health recommendations.
    """
    
    def __init__(self):
        """Initialize the crew with optional dependencies."""
        self._available = self._check_dependencies()
    
    def _check_dependencies(self) -> bool:
        """Check if CrewAI is available."""
        try:
            import crewai
            from langchain_groq import ChatGroq
            return True
        except ImportError as e:
            logger.info(f"CrewAI dependencies not available: {e}")
            return False
    
    def analyze(self, report_text: str, context: str = "") -> Optional[Dict[str, Any]]:
        """
        Run the crew analysis on report text.
        
        Args:
            report_text: The medical report text to analyze
            context: Optional RAG context to enhance analysis
            
        Returns:
            Structured analysis result or None if unavailable
        """
        if not self._available:
            return None
        
        try:
            # Get Groq API key from environment
            groq_api_key = os.getenv("GROQ_API_KEY")
            groq_model = os.getenv("GROQ_MODEL", "llama3-8b-8192")
            
            if not groq_api_key:
                logger.warning("GROQ_API_KEY not set, falling back to mock")
                return None
            
            # Run the analysis
            return self._run_analysis(report_text, context, groq_api_key, groq_model)
            
        except Exception as e:
            logger.error(f"CrewAI analysis failed: {e}")
            return None
    
    def _run_analysis(self, report_text: str, context: str, api_key: str, model: str) -> Optional[Dict[str, Any]]:
        """
        Run the actual CrewAI analysis.
        
        This method will be implemented with actual CrewAI agents when dependencies are available.
        """
        try:
            from crewai import Agent, Task, Crew, Process
            from langchain_groq import ChatGroq
            from app.ai.prompts import MEDICAL_ANALYSIS_PROMPT
            from app.ai.parser import parse_medical_analysis, validate_analysis_schema
            
            # Initialize LLM
            llm = ChatGroq(
                groq_api_key=api_key,
                model_name=model,
                temperature=0.1
            )
            
            # Create agents
            medical_agent = Agent(
                role="Medical Analyst",
                goal="Analyze medical reports and identify conditions, abnormal markers, and risk factors",
                backstory="You are a medical AI assistant with expertise in analyzing lab reports and medical documents.",
                llm=llm,
                verbose=False
            )
            
            nutrition_agent = Agent(
                role="Nutritionist",
                goal="Provide dietary recommendations based on medical conditions",
                backstory="You are a clinical nutritionist specializing in therapeutic diets for various medical conditions.",
                llm=llm,
                verbose=False
            )
            
            # Create tasks
            medical_task = Task(
                description=f"Analyze this medical report and extract conditions, abnormal markers, and risk factors:\n\n{report_text}\n\nContext:\n{context}",
                expected_output="JSON with conditions, abnormal_markers, and risk_score",
                agent=medical_agent
            )
            
            nutrition_task = Task(
                description="Based on the medical analysis, provide food recommendations, nutrients, and lifestyle advice",
                expected_output="JSON with foods_to_avoid, recommended_foods, recommended_nutrients, warnings, lifestyle",
                agent=nutrition_agent
            )
            
            # Create and run crew
            crew = Crew(
                agents=[medical_agent, nutrition_agent],
                tasks=[medical_task, nutrition_task],
                process=Process.sequential,
                verbose=False
            )
            
            result = crew.kickoff()
            
            # Parse and validate result
            if isinstance(result, dict):
                if validate_analysis_schema(result):
                    return result
            elif isinstance(result, str):
                parsed = parse_medical_analysis(result)
                if parsed and validate_analysis_schema(parsed):
                    return parsed
            
            return None
            
        except Exception as e:
            logger.error(f"CrewAI crew execution failed: {e}")
            return None


class FoodRiskCrew:
    """
    CrewAI crew for food risk assessment.
    
    Evaluates individual food items against user's medical profile.
    """
    
    def __init__(self):
        """Initialize the crew with optional dependencies."""
        self._available = self._check_dependencies()
    
    def _check_dependencies(self) -> bool:
        """Check if CrewAI is available."""
        try:
            import crewai
            from langchain_groq import ChatGroq
            return True
        except ImportError:
            return False
    
    def assess(self, food_name: str, conditions: list) -> Optional[Dict[str, Any]]:
        """
        Assess the risk level of a food item.
        
        Args:
            food_name: Name of the food item
            conditions: List of user's medical conditions
            
        Returns:
            Risk assessment result or None if unavailable
        """
        if not self._available:
            return None
        
        try:
            groq_api_key = os.getenv("GROQ_API_KEY")
            if not groq_api_key:
                return None
            
            from crewai import Agent, Task, Crew, Process
            from langchain_groq import ChatGroq
            
            llm = ChatGroq(
                groq_api_key=groq_api_key,
                model_name=os.getenv("GROQ_MODEL", "llama3-8b-8192"),
                temperature=0.1
            )
            
            agent = Agent(
                role="Food Risk Assessor",
                goal="Assess food items for health risk based on medical conditions",
                backstory="You are a clinical dietitian specializing in food safety for medical conditions.",
                llm=llm,
                verbose=False
            )
            
            task = Task(
                description=f"Assess the risk level of '{food_name}' for someone with conditions: {conditions}",
                expected_output="JSON with status (Recommended/Safe/Moderate/Risky/Very Risky), reason, and healthy_alternatives",
                agent=agent
            )
            
            crew = Crew(
                agents=[agent],
                tasks=[task],
                process=Process.sequential,
                verbose=False
            )
            
            return crew.kickoff()
            
        except Exception as e:
            logger.error(f"Food risk assessment failed: {e}")
            return None