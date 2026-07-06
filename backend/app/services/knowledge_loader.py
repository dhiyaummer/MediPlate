"""
Knowledge Loader Module
=======================
Loads medical knowledge documents from the knowledge/ directory.
"""

import os
import logging
from typing import List, Optional

logger = logging.getLogger("app.services.knowledge_loader")

# Constants
KNOWLEDGE_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "knowledge")
SUPPORTED_EXTENSIONS = {".pdf", ".txt", ".md"}


def get_knowledge_documents() -> List[str]:
    """
    Load all knowledge documents from the knowledge/ directory.
    
    Returns:
        List of document contents as strings.
    """
    if not os.path.exists(KNOWLEDGE_PATH):
        logger.info(f"Knowledge directory not found at {KNOWLEDGE_PATH}")
        return []
    
    documents = []
    
    for filename in os.listdir(KNOWLEDGE_PATH):
        file_path = os.path.join(KNOWLEDGE_PATH, filename)
        
        if not os.path.isfile(file_path):
            continue
            
        ext = os.path.splitext(filename)[1].lower()
        
        if ext not in SUPPORTED_EXTENSIONS:
            continue
        
        try:
            if ext == ".pdf":
                try:
                    from langchain_community.document_loaders import PyPDFLoader
                    loader = PyPDFLoader(file_path)
                    docs = loader.load()
                    documents.extend([doc.page_content for doc in docs])
                except ImportError:
                    logger.warning("PyPDFLoader not available, skipping PDF files")
            elif ext == ".txt":
                with open(file_path, "r", encoding="utf-8") as f:
                    documents.append(f.read())
            elif ext == ".md":
                # Try unstructured first, fall back to plain text
                try:
                    from langchain_community.document_loaders import UnstructuredMarkdownLoader
                    loader = UnstructuredMarkdownLoader(file_path)
                    docs = loader.load()
                    documents.extend([doc.page_content for doc in docs])
                except ImportError:
                    # Fall back to reading as plain text
                    with open(file_path, "r", encoding="utf-8") as f:
                        documents.append(f.read())
                    
            logger.info(f"Loaded knowledge document: {filename}")
            
        except Exception as e:
            logger.warning(f"Failed to load {filename}: {e}")
    
    return documents


def has_knowledge() -> bool:
    """
    Check if knowledge directory has any supported documents.
    
    Returns:
        True if knowledge exists, False otherwise.
    """
    if not os.path.exists(KNOWLEDGE_PATH):
        return False
    
    for filename in os.listdir(KNOWLEDGE_PATH):
        ext = os.path.splitext(filename)[1].lower()
        if ext in SUPPORTED_EXTENSIONS:
            return True
    
    return False