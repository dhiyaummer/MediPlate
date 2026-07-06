from fastapi import APIRouter, UploadFile, File, Query, BackgroundTasks, HTTPException, status
from bson import ObjectId
from app.schemas.report import (
    ReportUploadResponse,
    ReportHistoryResponse,
    ReportStatusResponse,
    AnalysisResult,
)
from app.dependencies import DatabaseDep, CurrentUserDep
from app.services.report_service import upload_report, get_report_history, retry_report_analysis

router = APIRouter(prefix="/report", tags=["Reports"])


@router.post(
    "/upload",
    response_model=ReportUploadResponse,
    status_code=201,
    summary="Upload a medical or nutrition report",
    description=(
        "Accepts PDF or image files (PNG, JPG) up to 20 MB. "
        "The file is queued for AI-powered analysis in the background. "
        "Requires authentication."
    ),
)
async def upload(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(..., description="PDF or image file to upload"),
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    user_id = str(current_user["_id"])
    return await upload_report(db, user_id, file, background_tasks)


@router.get(
    "/history",
    response_model=ReportHistoryResponse,
    summary="Get the authenticated user's report upload history",
    description=(
        "Returns a paginated list of all reports uploaded by the current user, "
        "sorted by upload date (newest first). "
        "Requires authentication."
    ),
)
async def history(
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
    page: int = Query(default=1, ge=1, description="Page number (1-indexed)"),
    page_size: int = Query(default=10, ge=1, le=100, description="Items per page"),
):
    user_id = str(current_user["_id"])
    return await get_report_history(db, user_id, page, page_size)


@router.get(
    "/{report_id}/status",
    response_model=ReportStatusResponse,
    summary="Get parsing and analysis status of a medical report",
    description="Returns the status ('pending', 'processing', 'completed', 'failed') of the report analysis.",
)
async def get_status(
    report_id: str,
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    try:
        report_oid = ObjectId(report_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid report ID format."
        )

    user_oid = ObjectId(current_user["_id"])
    report = await db["reports"].find_one({"_id": report_oid, "user_id": user_oid})
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found or not owned by user."
        )

    return ReportStatusResponse(
        status=report.get("status", "pending"),
        error_message=report.get("error_message")
    )


@router.get(
    "/{report_id}/analysis",
    response_model=AnalysisResult,
    summary="Get the medical report analysis structured JSON output",
    description="Returns the parsed biomarkers, warnings, and suggested diet criteria. Only works if report status is 'completed'.",
)
async def get_analysis(
    report_id: str,
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    try:
        report_oid = ObjectId(report_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid report ID format."
        )

    user_oid = ObjectId(current_user["_id"])
    report = await db["reports"].find_one({"_id": report_oid, "user_id": user_oid})
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found or not owned by user."
        )

    report_status = report.get("status", "pending")
    if report_status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Report analysis is not ready. Status: '{report_status}'."
        )

    analysis_res = report.get("analysis_result")
    if not analysis_res:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis result is missing for this completed report."
        )

    return AnalysisResult(**analysis_res)


@router.post(
    "/{report_id}/retry",
    summary="Retry a failed report analysis",
    description="Reschedules the background parsing worker task for a failed or stuck report process. Requires owner authorization.",
)
async def retry_analysis(
    report_id: str,
    background_tasks: BackgroundTasks,
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    try:
        report_oid = ObjectId(report_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid report ID format."
        )

    user_oid = ObjectId(current_user["_id"])
    report = await db["reports"].find_one({"_id": report_oid, "user_id": user_oid})
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found or not owned by user."
        )

    return await retry_report_analysis(db, report_id, background_tasks)
