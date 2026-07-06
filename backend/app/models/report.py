from datetime import datetime
from typing import Optional
from app.models.base import MongoBaseModel, PyObjectId
from pydantic import Field


class ReportModel(MongoBaseModel):
    """Represents a medical/nutrition report uploaded by a user."""

    user_id: PyObjectId
    file_name: str
    file_url: str                  # URL in object storage (e.g. S3 / GridFS)
    file_size_bytes: int
    mime_type: str                 # application/pdf, image/png, …
    status: str = "pending"        # pending | processing | completed | failed
    analysis_result: Optional[dict] = None
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    processed_at: Optional[datetime] = None
