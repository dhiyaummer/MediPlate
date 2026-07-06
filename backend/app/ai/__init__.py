"""
MediPlate AI - AI Engine Module
==============================
This module provides AI-powered medical report analysis using LangChain, CrewAI, and RAG.

Providers:
- MockAIProvider: Rule-based keyword matching (default/fallback)
- CrewAIRAGProvider: LangChain + CrewAI + RAG based analysis
"""

from .provider import get_ai_provider, BaseAIProvider, MockAIProvider, CrewAIRAGProvider

__all__ = [
    "get_ai_provider",
    "BaseAIProvider",
    "MockAIProvider",
    "CrewAIRAGProvider",
]