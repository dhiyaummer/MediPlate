"""
CrewAI RAG Provider
====================
Complete AI provider using CrewAI, LangChain, and RAG with XAI enhancements.
"""

import os
import logging
import time
import json
import re
from typing import Dict, Any, Optional, List

logger = logging.getLogger("app.services.crew_ai_provider")

# Singleton instances
_crew = None
_llm = None
_rag_retriever = None


class CrewAIRAGProvider:
    """
    CrewAI + RAG based AI Provider for medical report analysis.
    
    This provider uses LangChain, CrewAI, and RAG to provide more sophisticated
    analysis with XAI features. Falls back to MockAIProvider if dependencies are unavailable.
    """
    
    def __init__(self):
        """Initialize the provider."""
        self._available = self._check_dependencies()
        if self._available:
            self._llm = self._get_llm()
            self._rag_retriever = self._get_rag_retriever()
    
    def _check_dependencies(self) -> bool:
        """Check if required AI dependencies are available."""
        try:
            import crewai
            import langchain
            from langchain_groq import ChatGroq
            from langchain_core.prompts import PromptTemplate
            from langchain_core.output_parsers import JsonOutputParser
            return True
        except ImportError as e:
            logger.info(f"CrewAI dependencies not available: {e}")
            return False
    
    def _get_llm(self):
        """Get or create the LLM singleton."""
        global _llm
        
        if _llm is not None:
            return _llm
        
        groq_api_key = os.getenv("GROQ_API_KEY")
        groq_model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        
        if not groq_api_key:
            logger.warning("GROQ_API_KEY not set")
            return None
        
        try:
            from langchain_groq import ChatGroq
            
            _llm = ChatGroq(
                groq_api_key=groq_api_key,
                model_name=groq_model,
                temperature=0.1,
                max_tokens=4096
            )
            
            logger.info(f"Initialized Groq LLM with model: {groq_model}")
            return _llm
            
        except Exception as e:
            logger.error(f"Failed to initialize LLM: {e}")
            return None
    
    def _get_rag_retriever(self):
        """Get the RAG retriever singleton."""
        global _rag_retriever
        
        if _rag_retriever is not None:
            return _rag_retriever
        
        try:
            from app.services.rag import get_rag_retriever
            _rag_retriever = get_rag_retriever()
            return _rag_retriever
        except Exception as e:
            logger.warning(f"Failed to get RAG retriever: {e}")
            return None
    
    def analyze_medical_report(self, report_text: str) -> Dict[str, Any]:
        """
        Analyze medical report using CrewAI + RAG.
        
        Falls back to MockAIProvider if dependencies are unavailable.
        
        Args:
            report_text: Cleaned text extracted from the medical report.
            
        Returns:
            Structured analysis result with XAI enhancements.
        """
        if not self._available:
            logger.info("Falling back to MockAIProvider (dependencies unavailable)")
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider().analyze_medical_report(report_text)
        
        start_time = time.time()
        
        try:
            # Get RAG context
            logger.info("Retrieving context from knowledge base...")
            context = self._get_rag_context(report_text)
            
            # Run LangChain analysis (more reliable than CrewAI kickoff)
            logger.info("Running LangChain analysis...")
            result = self._run_langchain_analysis(report_text, context)
            
            if result:
                elapsed_time = time.time() - start_time
                logger.info(f"CrewAI analysis completed in {elapsed_time:.2f}s")
                return result
            
            # Fallback to mock if analysis returns None
            logger.warning("CrewAI returned no result, falling back to mock")
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider().analyze_medical_report(report_text)
            
        except Exception as e:
            logger.error(f"CrewAI analysis failed: {e}")
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider().analyze_medical_report(report_text)
    
    def _get_rag_context(self, report_text: str) -> str:
        """Get relevant context from RAG knowledge base."""
        if self._rag_retriever is None:
            return ""
        
        try:
            context = self._rag_retriever.retrieve_context(report_text)
            if context:
                logger.info(f"Retrieved context: {len(context)} characters")
            return context or ""
        except Exception as e:
            logger.warning(f"RAG context retrieval failed: {e}")
            return ""
    
    def _run_langchain_analysis(self, report_text: str, context: str) -> Optional[Dict[str, Any]]:
        """Run the LangChain analysis pipeline with proper JSON output parsing."""
        if self._llm is None:
            return None
        
        try:
            from langchain_core.prompts import PromptTemplate
            from langchain_core.output_parsers import JsonOutputParser
            
            # Get the prompt template
            prompt_template = self._get_medical_analysis_prompt()
            
            # Create the chain
            chain = prompt_template | self._llm | JsonOutputParser()
            
            # Run the chain
            result = chain.invoke({
                "report_text": report_text,
                "context": context
            })
            
            # Validate the result
            if self._validate_result(result):
                return result
            
            return None
            
        except Exception as e:
            logger.error(f"LangChain analysis failed: {e}")
            return None
    
    def _get_medical_analysis_prompt(self) -> Any:
        """Get the medical analysis prompt template."""
        from langchain_core.prompts import PromptTemplate
        
        template = """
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
        
        return PromptTemplate(
            template=template,
            input_variables=["report_text", "context"]
        )
    
    def _validate_result(self, result: Dict[str, Any]) -> bool:
        """Validate that the result has the required schema."""
        required_keys = [
            "summary",
            "conditions",
            "abnormal_markers",
            "foods_to_avoid",
            "recommended_foods",
            "recommended_nutrients",
            "warnings",
            "lifestyle",
            "risk_score"
        ]
        
        if not isinstance(result, dict):
            return False
        
        return all(key in result for key in required_keys)
    
    def evaluate_food(
        self,
        food_name: str,
        conditions: List[str],
        abnormal_markers: List[Dict]
    ) -> Dict[str, Any]:
        """
        Evaluate a food item with XAI explanations.
        
        Args:
            food_name: Name of the food to evaluate.
            conditions: List of medical conditions.
            abnormal_markers: List of abnormal biomarkers.
            
        Returns:
            Food evaluation with XAI.
        """
        if not self._available:
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider().evaluate_food(food_name, conditions, abnormal_markers)
        
        try:
            from langchain_core.prompts import PromptTemplate
            from langchain_core.output_parsers import JsonOutputParser
            
            prompt_template = self._get_food_risk_prompt()
            chain = prompt_template | self._llm | JsonOutputParser()
            
            result = chain.invoke({
                "food_name": food_name,
                "conditions": conditions,
                "abnormal_markers": abnormal_markers
            })
            
            if result:
                return result
            
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider().evaluate_food(food_name, conditions, abnormal_markers)
            
        except Exception as e:
            logger.error(f"Food evaluation failed: {e}")
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider().evaluate_food(food_name, conditions, abnormal_markers)
    
    def _get_food_risk_prompt(self) -> Any:
        """Get the food risk assessment prompt template."""
        from langchain_core.prompts import PromptTemplate
        
        template = """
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
        
        return PromptTemplate(
            template=template,
            input_variables=["food_name", "conditions", "abnormal_markers"]
        )
    
    def evaluate_restaurant(
        self,
        menu_items: List[str],
        conditions: List[str],
        diet_preference: str = "balanced",
        allergies: List[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Evaluate restaurant menu items with XAI explanations.
        
        Args:
            menu_items: List of menu item names.
            conditions: List of medical conditions.
            diet_preference: User's diet preference.
            allergies: List of food allergies.
            
        Returns:
            List of evaluated menu items with XAI.
        """
        if not self._available:
            from app.services.mock_ai_provider import MockAIProvider
            return [MockAIProvider().evaluate_food(item, conditions, []) for item in menu_items]
        
        try:
            from langchain_core.prompts import PromptTemplate
            from langchain_core.output_parsers import JsonOutputParser
            
            prompt_template = self._get_restaurant_prompt()
            chain = prompt_template | self._llm | JsonOutputParser()
            
            result = chain.invoke({
                "menu_items": menu_items,
                "conditions": conditions,
                "diet_preference": diet_preference,
                "allergies": allergies or []
            })
            
            if isinstance(result, list):
                return result
            
            from app.services.mock_ai_provider import MockAIProvider
            return [MockAIProvider().evaluate_food(item, conditions, []) for item in menu_items]
            
        except Exception as e:
            logger.error(f"Restaurant evaluation failed: {e}")
            from app.services.mock_ai_provider import MockAIProvider
            return [MockAIProvider().evaluate_food(item, conditions, []) for item in menu_items]
    
    def _get_restaurant_prompt(self) -> Any:
        """Get the restaurant evaluation prompt template."""
        from langchain_core.prompts import PromptTemplate
        
        template = """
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
        
        return PromptTemplate(
            template=template,
            input_variables=["menu_items", "conditions", "diet_preference", "allergies"]
        )