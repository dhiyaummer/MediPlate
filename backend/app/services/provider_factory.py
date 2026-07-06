"""
Provider Factory Module
=======================
Factory to create AI providers based on configuration.
"""

import logging
from typing import Any

logger = logging.getLogger("app.services.provider_factory")


def get_ai_provider() -> Any:
    """
    Factory to get the appropriate AI provider.
    
    Reads AI_PROVIDER from environment and returns:
    - CrewAIRAGProvider if AI_PROVIDER=crewai
    - MockAIProvider otherwise (default)
    
    Returns:
        An AI provider instance.
    """
    from app.config import get_settings
    
    settings = get_settings()
    provider_type = getattr(settings, 'AI_PROVIDER', 'mock')
    
    logger.info(f"Creating AI provider: {provider_type}")
    
    if provider_type == "crewai":
        try:
            from app.services.crew_ai_provider import CrewAIRAGProvider
            return CrewAIRAGProvider()
        except ImportError as e:
            logger.warning(f"CrewAI provider not available, falling back to mock: {e}")
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider()
        except Exception as e:
            logger.error(f"Failed to create CrewAI provider, falling back to mock: {e}")
            from app.services.mock_ai_provider import MockAIProvider
            return MockAIProvider()
    
    # Default to mock
    from app.services.mock_ai_provider import MockAIProvider
    return MockAIProvider()