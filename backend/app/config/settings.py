import os
import json
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "MediPlate AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # MongoDB Atlas
    MONGODB_URI: str = "mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority"
    DATABASE_NAME: str = "mediplate_ai"

    # JWT
    SECRET_KEY: str = "change-this-to-a-super-secure-secret-key-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS - stored as string in .env, parsed to list
    ALLOWED_ORIGINS_RAW: str = '["http://localhost:5173","http://localhost:3000","http://127.0.0.1:5173"]'
    
    @property
    def ALLOWED_ORIGINS(self) -> List[str]:
        """Parse ALLOWED_ORIGINS_RAW from .env into a list."""
        try:
            return json.loads(self.ALLOWED_ORIGINS_RAW)
        except (json.JSONDecodeError, TypeError):
            return [
                "http://localhost:5173",
                "http://localhost:3000",
                "http://127.0.0.1:5173",
            ]

    # Uploads
    UPLOAD_DIRECTORY: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 10

    # AI Provider Configuration
    AI_PROVIDER: str = "mock"  # "mock" or "crewai"

    # Groq API
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    # LangChain / RAG
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    CHROMA_DB_PATH: str = "./chroma_db"
    KNOWLEDGE_BASE_PATH: str = "./knowledge"
    VECTOR_COLLECTION: str = "medical_knowledge"

    # CrewAI
    ENABLE_CREWAI: bool = True
    ENABLE_RAG: bool = True
    ENABLE_EXPLAINABLE_AI: bool = True

    # Logging
    LOG_LEVEL: str = "INFO"

    # OCR
    ENABLE_OCR: bool = True
    TESSERACT_CMD: str = ""

    # PDF Processing
    PDF_EXTRACTOR: str = "pypdf"

    # Recommendation Settings
    DEFAULT_DAILY_CALORIES: int = 2000
    DEFAULT_WATER_INTAKE_LITERS: float = 2.5

    # Application Features
    ENABLE_RESTAURANT_RECOMMENDATIONS: bool = True
    ENABLE_MEAL_PLANNER: bool = True
    ENABLE_FOOD_RISK_ANALYSIS: bool = True
    ENABLE_REPORT_HISTORY: bool = True

    # AI Performance
    CACHE_VECTOR_STORE: bool = True
    CACHE_RETRIEVER: bool = True
    CACHE_EMBEDDINGS: bool = True

    # Development
    MOCK_AI_ON_FAILURE: bool = True

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
        env_file_encoding = "utf-8"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance — avoids re-parsing .env on every request."""
    return Settings()