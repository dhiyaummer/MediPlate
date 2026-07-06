"""
LLM (Large Language Model) Module
=================================
This module provides LLM configurations for AI analysis.

Uses ChatGroq through LangChain for medical report analysis.
"""

import os
import logging
from typing import Optional, Any

logger = logging.getLogger("app.ai.llm")


class MedicalLLM:
    """
    Large Language Model for medical analysis.
    
    This class handles LLM interactions for medical report analysis.
    Uses Groq API for fast inference.
    """
    
    _instance = None
    _llm = None
    
    def __new__(cls):
        """Singleton pattern to avoid recreating LLM on every request."""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        """Initialize the LLM (placeholder)."""
        if not hasattr(self, '_initialized'):
            self._initialized = True
            self._available = self._check_dependencies()
            if self._available:
                self._llm = self._initialize_llm()
    
    def _check_dependencies(self) -> bool:
        """Check if LLM dependencies are available."""
        try:
            from langchain_groq import ChatGroq
            return True
        except ImportError as e:
            logger.info(f"LLM dependencies not available: {e}")
            return False
    
    def _initialize_llm(self) -> Any:
        """Initialize the Groq LLM."""
        groq_api_key = os.getenv("GROQ_API_KEY")
        groq_model = os.getenv("GROQ_MODEL", "llama3-8b-8192")
        
        if not groq_api_key:
            logger.warning("GROQ_API_KEY not set")
            return None
        
        try:
            from langchain_groq import ChatGroq
            
            llm = ChatGroq(
                groq_api_key=groq_api_key,
                model_name=groq_model,
                temperature=0.1,
                max_tokens=4096
            )
            
            logger.info(f"Initialized Groq LLM with model: {groq_model}")
            return llm
            
        except Exception as e:
            logger.error(f"Failed to initialize LLM: {e}")
            return None
    
    def generate(self, prompt: str, **kwargs) -> Optional[str]:
        """
        Generate text from prompt.
        
        Returns None if dependencies are unavailable.
        """
        if not self._available or not self._llm:
            return None
        
        try:
            response = self._llm.invoke(prompt)
            return response.content if hasattr(response, 'content') else str(response)
        except Exception as e:
            logger.error(f"LLM generation failed: {e}")
            return None
    
    def get_llm(self) -> Any:
        """Get the underlying LLM instance."""
        return self._llm