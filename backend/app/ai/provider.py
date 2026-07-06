"""
AI Provider Interface and Implementations
========================================
This module defines the base AI provider interface and concrete implementations.

- BaseAIProvider: Abstract base class defining the interface
- MockAIProvider: Rule-based keyword matching (default/fallback)
- CrewAIRAGProvider: LangChain + CrewAI + RAG based analysis
"""

import json
import logging
import os
from typing import Dict, Any, Optional, List
from functools import lru_cache

logger = logging.getLogger("app.ai.provider")


class BaseAIProvider:
    """
    Base class defining the interface for AI medical report analysis.
    
    All AI providers must implement the analyze_medical_report method
    to return a consistent JSON schema.
    """
    
    def analyze_medical_report(self, report_text: str) -> Dict[str, Any]:
        """
        Analyze report text and return a structured dictionary.
        
        Args:
            report_text (str): Cleaned text extracted from the medical report.
            
        Returns:
            dict: Structured analysis result with the following keys:
                - summary: str - Overall analysis summary
                - conditions: list[str] - Detected medical conditions
                - abnormal_markers: list[dict] - Abnormal lab values
                - foods_to_avoid: list[str] - Foods to avoid
                - recommended_foods: list[str] - Recommended foods
                - recommended_nutrients: list[str] - Recommended nutrients
                - warnings: list[str] - Health warnings
                - lifestyle: list[str] - Lifestyle recommendations
                - risk_score: int - Risk score (0-100)
        """
        raise NotImplementedError("Providers must implement analyze_medical_report method")


class MockAIProvider(BaseAIProvider):
    """
    Mock AI Provider that performs rule-based keyword matching on report text
    to generate realistic, context-sensitive clinical analysis structures.
    
    This is the default/fallback provider that requires no external dependencies.
    """
    
    def analyze_medical_report(self, report_text: str) -> Dict[str, Any]:
        """
        Analyze medical report using rule-based keyword matching.
        
        This method provides a reliable fallback when AI dependencies are unavailable.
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


class CrewAIRAGProvider(BaseAIProvider):
    """
    CrewAI + RAG based AI Provider for medical report analysis.
    
    This provider uses LangChain, CrewAI, and RAG to provide more sophisticated
    analysis. Falls back to MockAIProvider if dependencies are unavailable.
    """
    
    def __init__(self):
        """Initialize the CrewAI RAG provider with optional dependencies."""
        self._crewai_available = self._check_dependencies()
        self._vector_store = None
        self._retriever = None
        
        if self._crewai_available:
            try:
                self._initialize_rag()
            except Exception as e:
                logger.warning(f"Failed to initialize RAG: {e}")
                self._crewai_available = False
    
    def _check_dependencies(self) -> bool:
        """Check if required AI dependencies are available."""
        try:
            import crewai
            import langchain
            from langchain_groq import ChatGroq
            return True
        except ImportError as e:
            logger.info(f"CrewAI dependencies not available: {e}")
            return False
    
    def _initialize_rag(self) -> None:
        """Initialize the RAG pipeline with vector store and retriever."""
        from app.ai.rag import MedicalKnowledgeRetriever
        self._retriever = MedicalKnowledgeRetriever()
    
    def analyze_medical_report(self, report_text: str) -> Dict[str, Any]:
        """
        Analyze medical report using CrewAI + RAG.
        
        Falls back to MockAIProvider if dependencies are unavailable.
        """
        if not self._crewai_available:
            logger.info("Falling back to MockAIProvider")
            return MockAIProvider().analyze_medical_report(report_text)
        
        try:
            # Get RAG context
            context = self._get_rag_context(report_text)
            
            # Run CrewAI analysis
            result = self._run_crewai_analysis(report_text, context)
            
            if result:
                return result
            
            # Fallback to mock if crewai returns None
            return MockAIProvider().analyze_medical_report(report_text)
            
        except Exception as e:
            logger.error(f"CrewAI analysis failed: {e}")
            return MockAIProvider().analyze_medical_report(report_text)
    
    def _get_rag_context(self, report_text: str) -> str:
        """Get relevant context from RAG knowledge base."""
        if self._retriever:
            try:
                context = self._retriever.retrieve_context(report_text)
                if context:
                    return context
            except Exception as e:
                logger.warning(f"RAG context retrieval failed: {e}")
        return ""
    
    def _run_crewai_analysis(self, report_text: str, context: str) -> Optional[Dict[str, Any]]:
        """Run the CrewAI analysis pipeline."""
        try:
            from app.ai.crew import MedicalAnalysisCrew
            crew = MedicalAnalysisCrew()
            return crew.analyze(report_text, context)
        except Exception as e:
            logger.error(f"CrewAI crew analysis failed: {e}")
            return None


def get_ai_provider(provider_type: str = "mock") -> BaseAIProvider:
    """
    Factory to retrieve an instantiated AI provider.
    
    Args:
        provider_type: Type of provider to use ("mock" or "crewai")
        
    Returns:
        BaseAIProvider: An instantiated AI provider
        
    Note:
        Defaults to "mock" if provider_type is not recognized or dependencies unavailable.
    """
    if provider_type == "mock":
        return MockAIProvider()
    
    if provider_type == "crewai":
        return CrewAIRAGProvider()
    
    # Unknown provider - default to mock
    logger.warning(f"Unknown AI Provider type '{provider_type}', defaulting to mock")
    return MockAIProvider()


def analyze_medical_report(report_text: str) -> Dict[str, Any]:
    """
    Convenience method to run the default provider analysis on text.
    
    Uses the AI_PROVIDER environment variable to determine which provider to use.
    Defaults to "mock" if not configured.
    """
    from app.config import get_settings
    settings = get_settings()
    
    # Get provider type from environment, default to mock
    provider_type = getattr(settings, 'AI_PROVIDER', 'mock')
    
    provider = get_ai_provider(provider_type)
    return provider.analyze_medical_report(report_text)