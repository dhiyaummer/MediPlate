"""
Embeddings Module
=================
Provides embedding models for RAG using Sentence Transformers.
"""

import os
import logging
from typing import List, Optional

logger = logging.getLogger("app.services.embeddings")

# Singleton instance
_embedding_model = None


def get_embedding_model():
    """
    Get or create the embedding model singleton.
    
    Uses Sentence Transformers with all-MiniLM-L6-v2 model.
    
    Returns:
        The embedding model or None if unavailable.
    """
    global _embedding_model
    
    if _embedding_model is not None:
        return _embedding_model
    
    try:
        from langchain_community.embeddings import HuggingFaceEmbeddings
        
        model_name = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
        
        logger.info(f"Loading Sentence Transformers embedding model ({model_name})...")
        
        _embedding_model = HuggingFaceEmbeddings(
            model_name=model_name
        )
        
        logger.info("Embedding model loaded successfully")
        return _embedding_model
        
    except ImportError as e:
        logger.warning(f"Sentence Transformers not available: {e}")
        return None
    except Exception as e:
        logger.error(f"Failed to load embedding model: {e}")
        return None


def embed_text(text: str) -> Optional[List[float]]:
    """
    Embed a single text string.
    
    Args:
        text: The text to embed.
        
    Returns:
        List of floats representing the embedding, or None if unavailable.
    """
    model = get_embedding_model()
    if model is None:
        return None
    
    try:
        return model.embed_query(text)
    except Exception as e:
        logger.error(f"Failed to embed text: {e}")
        return None


def embed_documents(documents: List[str]) -> Optional[List[List[float]]]:
    """
    Embed multiple documents.
    
    Args:
        documents: List of text documents to embed.
        
    Returns:
        List of embeddings, or None if unavailable.
    """
    model = get_embedding_model()
    if model is None:
        return None
    
    try:
        return model.embed_documents(documents)
    except Exception as e:
        logger.error(f"Failed to embed documents: {e}")
        return None