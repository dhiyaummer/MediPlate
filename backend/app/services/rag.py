"""
RAG (Retrieval-Augmented Generation) Module
==========================================
This module provides RAG components for enhanced medical analysis.

Components:
- MedicalKnowledgeRetriever: Retrieves relevant medical context
- Vector store management with ChromaDB
- Document loading and chunking
"""

import os
import logging
from typing import List, Dict, Any, Optional

logger = logging.getLogger("app.services.rag")

# Constants
VECTOR_DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "vector_db")
KNOWLEDGE_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "knowledge")
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150
TOP_K = 5

# Singleton instances
_rag_instance = None


class MedicalKnowledgeRetriever:
    """
    RAG retriever for medical knowledge.
    
    This class handles retrieval of relevant medical documents
    to enhance the analysis of medical reports.
    """
    
    def __new__(cls):
        """Singleton pattern to avoid rebuilding embeddings on every request."""
        global _rag_instance
        if _rag_instance is None:
            _rag_instance = super().__new__(cls)
        return _rag_instance
    
    def __init__(self):
        """Initialize the retriever."""
        if not hasattr(self, '_initialized'):
            self._initialized = True
            self._available = self._check_dependencies()
            self._vector_store = None
            if self._available:
                self._vector_store = self._get_or_create_vector_store()
    
    def _check_dependencies(self) -> bool:
        """Check if RAG dependencies are available."""
        try:
            import langchain
            import chromadb
            from langchain_community.embeddings import HuggingFaceEmbeddings
            return True
        except ImportError as e:
            logger.info(f"RAG dependencies not available: {e}")
            return False
    
    def _get_or_create_vector_store(self):
        """Get existing vector store or create new one."""
        if self._vector_store is not None:
            return self._vector_store
        
        try:
            from langchain_community.embeddings import HuggingFaceEmbeddings
            from langchain_chroma import Chroma
            from langchain_text_splitters import RecursiveCharacterTextSplitter
            
            # Create vector store directory if needed
            os.makedirs(VECTOR_DB_PATH, exist_ok=True)
            
            # Initialize embeddings
            embeddings = HuggingFaceEmbeddings(
                model_name="sentence-transformers/all-MiniLM-L6-v2"
            )
            
            # Try to load existing vector store
            if os.path.exists(VECTOR_DB_PATH) and os.listdir(VECTOR_DB_PATH):
                try:
                    vector_store = Chroma(
                        persist_directory=VECTOR_DB_PATH,
                        embedding_function=embeddings
                    )
                    logger.info("Loaded existing vector store")
                    self._vector_store = vector_store
                    return vector_store
                except Exception as e:
                    logger.warning(f"Failed to load existing vector store: {e}")
            
            # Create new vector store with knowledge base
            vector_store = self._build_knowledge_base(embeddings)
            self._vector_store = vector_store
            return vector_store
            
        except Exception as e:
            logger.error(f"Failed to create vector store: {e}")
            return None
    
    def _build_knowledge_base(self, embeddings) -> Any:
        """Build vector store from knowledge base files."""
        from langchain_chroma import Chroma
        from langchain_text_splitters import RecursiveCharacterTextSplitter
        
        # Check if knowledge folder exists
        if not os.path.exists(KNOWLEDGE_PATH):
            logger.info("No knowledge folder found, creating empty vector store")
            return Chroma(
                persist_directory=VECTOR_DB_PATH,
                embedding_function=embeddings
            )
        
        # Load documents from knowledge folder
        documents = []
        for filename in os.listdir(KNOWLEDGE_PATH):
            file_path = os.path.join(KNOWLEDGE_PATH, filename)
            
            try:
                if filename.endswith('.pdf'):
                    try:
                        from langchain_community.document_loaders import PyPDFLoader
                        loader = PyPDFLoader(file_path)
                        docs = loader.load()
                        documents.extend(docs)
                    except ImportError:
                        logger.warning("PyPDFLoader not available, skipping PDF files")
                elif filename.endswith('.txt'):
                    with open(file_path, "r", encoding="utf-8") as f:
                        content = f.read()
                        from langchain_core.documents import Document
                        documents.append(Document(page_content=content))
                elif filename.endswith('.md'):
                    # Try unstructured first, fall back to plain text
                    try:
                        from langchain_community.document_loaders import UnstructuredMarkdownLoader
                        loader = UnstructuredMarkdownLoader(file_path)
                        docs = loader.load()
                        documents.extend(docs)
                    except ImportError:
                        # Fall back to reading as plain text
                        with open(file_path, "r", encoding="utf-8") as f:
                            content = f.read()
                            from langchain_core.documents import Document
                            documents.append(Document(page_content=content))
                
                logger.info(f"Loaded knowledge document: {filename}")
            except Exception as e:
                logger.warning(f"Failed to load {filename}: {e}")
        
        if not documents:
            logger.info("No documents in knowledge folder, creating empty vector store")
            return Chroma(
                persist_directory=VECTOR_DB_PATH,
                embedding_function=embeddings
            )
        
        # Split documents
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP
        )
        splits = text_splitter.split_documents(documents)
        
        # Create vector store
        vector_store = Chroma.from_documents(
            documents=splits,
            embedding=embeddings,
            persist_directory=VECTOR_DB_PATH
        )
        
        logger.info(f"Created vector store with {len(splits)} document chunks")
        return vector_store
    
    def retrieve_context(self, query: str) -> Optional[str]:
        """
        Retrieve relevant medical context for a query.
        
        Args:
            query: The search query
            
        Returns:
            Combined context string or None if unavailable
        """
        if not self._available or not self._vector_store:
            return None
        
        try:
            retriever = self._vector_store.as_retriever(
                search_type="similarity",
                search_kwargs={"k": TOP_K}
            )
            
            docs = retriever.invoke(query)
            
            if docs:
                # Filter duplicates and short content
                unique_docs = []
                seen_content = set()
                
                for doc in docs:
                    content = doc.page_content.strip()
                    if content and content not in seen_content and len(content) > 50:
                        unique_docs.append(content)
                        seen_content.add(content)
                
                return "\n\n".join(unique_docs)
            
            return None
            
        except Exception as e:
            logger.error(f"Context retrieval failed: {e}")
            return None


def get_rag_retriever() -> Optional[MedicalKnowledgeRetriever]:
    """
    Get the RAG retriever singleton.
    
    Returns:
        MedicalKnowledgeRetriever instance or None if unavailable.
    """
    global _rag_instance
    
    if _rag_instance is None:
        _rag_instance = MedicalKnowledgeRetriever()
    
    return _rag_instance if _rag_instance._available else None