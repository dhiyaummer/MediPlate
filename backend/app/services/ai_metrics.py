"""
AI Metrics Module
==================
Tracks and logs AI evaluation metrics.
"""

import logging
import time
from typing import Dict, Any, Optional
from datetime import datetime

logger = logging.getLogger("app.services.ai_metrics")

# In-memory metrics store
_metrics_store: list = []


class AIMetrics:
    """
    Tracks AI execution metrics.
    """
    
    def __init__(self, operation: str):
        self.operation = operation
        self.start_time = time.time()
        self.end_time: Optional[float] = None
        self.retriever_score: Optional[float] = None
        self.prompt_tokens: Optional[int] = None
        self.completion_tokens: Optional[int] = None
        self.groq_latency: Optional[float] = None
        self.crew_execution_time: Optional[float] = None
        self.vector_search_time: Optional[float] = None
        self.json_parse_time: Optional[float] = None
        self.fallback_used: bool = False
        self.error: Optional[str] = None
    
    def finish(self) -> Dict[str, Any]:
        """Finish tracking and return metrics."""
        self.end_time = time.time()
        total_time = self.end_time - self.start_time
        
        metrics = {
            "operation": self.operation,
            "start_time": datetime.utcnow().isoformat(),
            "total_time": round(total_time, 3),
            "retriever_score": self.retriever_score,
            "prompt_tokens": self.prompt_tokens,
            "completion_tokens": self.completion_tokens,
            "groq_latency": self.groq_latency,
            "crew_execution_time": self.crew_execution_time,
            "vector_search_time": self.vector_search_time,
            "json_parse_time": self.json_parse_time,
            "fallback_used": self.fallback_used,
            "error": self.error
        }
        
        _metrics_store.append(metrics)
        logger.info(f"AI Metrics: {self.operation} completed in {total_time:.3f}s")
        
        return metrics


def get_metrics() -> list:
    """Get all recorded metrics."""
    return _metrics_store


def get_metrics_summary() -> Dict[str, Any]:
    """Get metrics summary statistics."""
    if not _metrics_store:
        return {"total_operations": 0}
    
    total = len(_metrics_store)
    fallback_count = sum(1 for m in _metrics_store if m.get("fallback_used"))
    avg_time = sum(m.get("total_time", 0) for m in _metrics_store) / total
    
    return {
        "total_operations": total,
        "fallback_rate": round(fallback_count / total * 100, 2) if total > 0 else 0,
        "average_time": round(avg_time, 3)
    }


def clear_metrics() -> None:
    """Clear all metrics (for testing)."""
    global _metrics_store
    _metrics_store = []
    logger.info("Cleared all metrics")