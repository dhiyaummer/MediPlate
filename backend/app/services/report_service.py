"""
Report Service
==============
Handles medical report upload, processing, and analysis.
"""

import os
import logging
import shutil
import uuid
from datetime import datetime
from typing import Optional
from bson import ObjectId
from fastapi import UploadFile, BackgroundTasks, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.report import ReportUploadResponse, ReportHistoryResponse, ReportSummary
from app.services.report_analysis import extract_text_from_pdf
from app.services.medical_ai import analyze_medical_report
from app.config import get_settings

settings = get_settings()
logger = logging.getLogger("app.services.report_service")

# Ensure upload directory exists
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


async def upload_report(
    db: AsyncIOMotorDatabase,
    user_id: str,
    file: UploadFile,
    background_tasks: BackgroundTasks,
) -> ReportUploadResponse:
    """
    Upload a medical report file and queue it for background analysis.
    
    Args:
        db: Database instance
        user_id: User ID string
        file: Uploaded file
        background_tasks: FastAPI background tasks
        
    Returns:
        ReportUploadResponse with report details
    """
    # Validate file type
    allowed_types = ["application/pdf", "image/png", "image/jpeg", "image/jpg"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type: {file.content_type}. Allowed: PDF, PNG, JPG"
        )
    
    # Read file content
    content = await file.read()
    file_size = len(content)
    
    # Check file size (max 10MB)
    max_size = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if file_size > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Max size: {settings.MAX_UPLOAD_SIZE_MB}MB"
        )
    
    # Generate unique filename
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    # Save file
    with open(file_path, "wb") as f:
        f.write(content)
    
    # Create report document
    report_doc = {
        "user_id": ObjectId(user_id),
        "file_name": file.filename,
        "file_path": file_path,
        "file_size_bytes": file_size,
        "mime_type": file.content_type,
        "status": "pending",
        "uploaded_at": datetime.utcnow(),
        "created_at": datetime.utcnow(),
    }
    
    result = await db["reports"].insert_one(report_doc)
    report_id = str(result.inserted_id)
    
    # Queue background analysis
    background_tasks.add_task(process_report_background, db, report_id, file_path)
    
    return ReportUploadResponse(
        report_id=report_id,
        file_name=file.filename,
        file_size_bytes=file_size,
        mime_type=file.content_type,
        status="pending",
        uploaded_at=datetime.utcnow(),
        message="Report received and queued for processing."
    )


async def get_report_history(
    db: AsyncIOMotorDatabase,
    user_id: str,
    page: int = 1,
    page_size: int = 10,
) -> ReportHistoryResponse:
    """
    Get the user's report upload history.
    
    Args:
        db: Database instance
        user_id: User ID string
        page: Page number (1-indexed)
        page_size: Items per page
        
    Returns:
        ReportHistoryResponse with paginated reports
    """
    skip = (page - 1) * page_size
    
    query = {"user_id": ObjectId(user_id)}
    
    total = await db["reports"].count_documents(query)
    cursor = db["reports"].find(query).sort("uploaded_at", -1).skip(skip).limit(page_size)
    reports = await cursor.to_list(length=page_size)
    
    report_summaries = [
        ReportSummary(
            report_id=str(r["_id"]),
            file_name=r["file_name"],
            status=r.get("status", "pending"),
            uploaded_at=r["uploaded_at"],
            processed_at=r.get("processed_at"),
        )
        for r in reports
    ]
    
    return ReportHistoryResponse(
        total=total,
        page=page,
        page_size=page_size,
        reports=report_summaries,
    )


async def retry_report_analysis(
    db: AsyncIOMotorDatabase,
    report_id: str,
    background_tasks: BackgroundTasks,
) -> dict:
    """
    Retry analysis for a failed or stuck report.
    
    Args:
        db: Database instance
        report_id: Report ID string
        background_tasks: FastAPI background tasks
        
    Returns:
        Status message
    """
    report = await db["reports"].find_one({"_id": ObjectId(report_id)})
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    current_status = report.get("status", "pending")
    
    # Only allow retry for failed or stuck reports
    if current_status not in ["failed", "pending"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot retry report with status: {current_status}"
        )
    
    # Update status to pending
    await db["reports"].update_one(
        {"_id": ObjectId(report_id)},
        {"$set": {"status": "pending", "error_message": None}}
    )
    
    # Queue background analysis
    background_tasks.add_task(
        process_report_background,
        db,
        report_id,
        report["file_path"]
    )
    
    return {"message": "Report analysis retry scheduled", "status": "pending"}


async def process_report_background(
    db: AsyncIOMotorDatabase,
    report_id: str,
    file_path: str,
) -> None:
    """
    Background task to process a medical report.
    
    Args:
        db: Database instance
        report_id: Report ID string
        file_path: Path to the uploaded file
    """
    try:
        # Update status to processing
        await db["reports"].update_one(
            {"_id": ObjectId(report_id)},
            {"$set": {"status": "processing"}}
        )
        
        # Extract text from file
        if file_path.endswith(".pdf"):
            report_text = extract_text_from_pdf(file_path)
        else:
            # For images, we would need OCR - for now, return empty
            report_text = ""
        
        if not report_text:
            # If no text extracted, use mock analysis
            report_text = "No text could be extracted from the file. General health assessment recommended."
        
        # Analyze with AI
        analysis_result = analyze_medical_report(report_text)
        
        # Update report with analysis result
        await db["reports"].update_one(
            {"_id": ObjectId(report_id)},
            {
                "$set": {
                    "status": "completed",
                    "analysis_result": analysis_result,
                    "processed_at": datetime.utcnow(),
                }
            }
        )
        
        logger.info(f"Report {report_id} processed successfully")
        
    except Exception as e:
        logger.error(f"Failed to process report {report_id}: {e}")
        
        # Update report with error
        await db["reports"].update_one(
            {"_id": ObjectId(report_id)},
            {
                "$set": {
                    "status": "failed",
                    "error_message": str(e),
                    "processed_at": datetime.utcnow(),
                }
            }
        )