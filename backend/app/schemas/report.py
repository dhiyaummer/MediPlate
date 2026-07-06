from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class ReportUploadResponse(BaseModel):
    """Returned after a successful file upload."""

    report_id: str
    file_name: str
    file_size_bytes: int
    mime_type: str
    status: str
    uploaded_at: datetime
    message: str = "Report received and queued for processing."


class ReportSummary(BaseModel):
    """Brief report info used in list responses."""

    report_id: str
    file_name: str
    status: str
    uploaded_at: datetime
    processed_at: Optional[datetime] = None


class ReportHistoryResponse(BaseModel):
    total: int
    page: int
    page_size: int
    reports: list[ReportSummary]


class ReportStatusResponse(BaseModel):
    """Response returned for status checking."""
    status: str
    error_message: Optional[str] = None


class AbnormalMarker(BaseModel):
    """Details of an out-of-range clinical biomarker."""
    marker: str
    value: str
    severity: str  # e.g., High, Low, Moderate


class AnalysisResult(BaseModel):
    """Key details parsed from medical AI analysis."""
    summary: str
    conditions: List[str]
    abnormal_markers: List[AbnormalMarker]
    foods_to_avoid: List[str]
    recommended_foods: List[str]
    recommended_nutrients: List[str]
    warnings: List[str]
    lifestyle: List[str]
    risk_score: int
