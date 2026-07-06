"""
Retriever Module
================
Provides document retrieval for RAG with improved quality filtering.
"""

import logging
import time
from typing import Optional, List

logger = logging.getLogger("app.services.retriever")

# Singleton instance
_retriever = None
_vector_store = None


def get_retriever(k: int = 5, score_threshold: float = 0.7):
    """
    Get or create the retriever singleton.
    
    Args:
        k: Number of documents to retrieve.
        score_threshold: Minimum similarity score threshold.
        
    Returns:
        Retriever or None if unavailable.
    """
    global _retriever, _vector_store
    
    if _retriever is not None:
        return _retriever
    
    try:
        from app.services.vector_store import get_vector_store
        
        _vector_store = get_vector_store()
        if _vector_store is None:
            return None
        
        _retriever = _vector_store.as_retriever(
            search_type="similarity_score_threshold",
            search_kwargs={"k": k, "score_threshold": score_threshold}
        )
        
        logger.info(f"Retriever created with k={k}, threshold={score_threshold}")
        return _retriever
        
    except Exception as e:
        logger.error(f"Failed to create retriever: {e}")
        return None


def retrieve_context(query: str, k: int = 5, score_threshold: float = 0.7) -> str:
    """
    Retrieve relevant context for a query.
    
    Filters duplicate documents and uses similarity threshold.
    
    Args:
        query: The search query.
        k: Number of documents to retrieve.
        score_threshold: Minimum similarity score.
        
    Returns:
        Combined context string or empty string if unavailable.
    """
    start_time = time.time()
    
    retriever = get_retriever(k, score_threshold)
    if retriever is None:
        return ""
    
    try:
        docs = retriever.invoke(query)
        
        if not docs:
            return ""
        
        # Filter duplicates and irrelevant chunks
        unique_docs = []
        seen_content = set()
        
        for doc in docs:
            content = doc.page_content.strip()
            # Skip if duplicate or too short
            if content and content not in seen_content and len(content) > 50:
                unique_docs.append(content)
                seen_content.add(content)
        
        context = "\n\n".join(unique_docs)
        
        elapsed_time = time.time() - start_time
        logger.info(f"Retrieved {len(unique_docs)} unique context documents in {elapsed_time:.3f}s")
        
        return context
        
    except Exception as e:
        logger.error(f"Failed to retrieve context: {e}")
        return ""


def get_retriever_score(docs: List) -> float:
    """
    Calculate average retriever similarity score.
    
    Args:
        docs: List of retrieved documents.
        
    Returns:
        Average similarity score.
    """
    if not docs:
        return 0.0
    
    scores = [getattr(doc, 'score', 0.5) for doc in docs]
    return sum(scores) / len(scores) if scores else 0.0