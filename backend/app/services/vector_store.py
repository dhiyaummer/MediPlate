"""
Vector Store Module
===================
Manages ChromaDB vector store for RAG.
"""

import os
import logging
from typing import Optional, Any

logger = logging.getLogger("app.services.vector_store")

# Constants - read from environment
CHROMA_DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "vector_db")
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150

# Singleton instance
_vector_store = None


def get_vector_store() -> Optional[Any]:
    """
    Get or create the vector store singleton.
    
    Returns:
        The vector store or None if unavailable.
    """
    global _vector_store
    
    if _vector_store is not None:
        return _vector_store
    
    try:
        from langchain_chroma import Chroma
        from app.services.embeddings import get_embedding_model
        from app.services.knowledge_loader import get_knowledge_documents, has_knowledge
        from langchain_text_splitters import RecursiveCharacterTextSplitter
        
        # Create directory if needed
        os.makedirs(CHROMA_DB_PATH, exist_ok=True)
        
        # Try to load existing vector store
        if os.path.exists(CHROMA_DB_PATH) and os.listdir(CHROMA_DB_PATH):
            try:
                _vector_store = Chroma(
                    persist_directory=CHROMA_DB_PATH,
                    embedding_function=get_embedding_model()
                )
                logger.info("Loaded existing vector store")
                return _vector_store
            except Exception as e:
                logger.warning(f"Failed to load existing vector store: {e}")
        
        # Create new vector store if no knowledge
        if not has_knowledge():
            _vector_store = Chroma(
                persist_directory=CHROMA_DB_PATH,
                embedding_function=get_embedding_model()
            )
            logger.info("Created empty vector store")
            return _vector_store
        
        # Build from knowledge
        documents = get_knowledge_documents()
        if not documents:
            _vector_store = Chroma(
                persist_directory=CHROMA_DB_PATH,
                embedding_function=get_embedding_model()
            )
            logger.info("Created empty vector store (no documents loaded)")
            return _vector_store
        
        # Split and create
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP
        )
        
        from langchain_core.documents import Document
        splits = text_splitter.split_documents([Document(page_content=doc) for doc in documents])
        
        _vector_store = Chroma.from_documents(
            documents=splits,
            embedding=get_embedding_model(),
            persist_directory=CHROMA_DB_PATH
        )
        
        logger.info(f"Created vector store with {len(splits)} chunks")
        return _vector_store
        
    except ImportError as e:
        logger.warning(f"Vector store dependencies not available: {e}")
        return None
    except Exception as e:
        logger.error(f"Failed to create vector store: {e}")
        return None


def get_retriever(k: int = 5):
    """
    Get a retriever from the vector store.
    
    Args:
        k: Number of documents to retrieve.
        
    Returns:
        Retriever or None if unavailable.
    """
    vector_store = get_vector_store()
    if vector_store is None:
        return None
    
    try:
        return vector_store.as_retriever(
            search_type="similarity",
            search_kwargs={"k": k}
        )
    except Exception as e:
        logger.error(f"Failed to create retriever: {e}")
        return None