"""
MediPlate AI — FastAPI Application Entry Point
================================================
Start with:
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Swagger UI  →  http://localhost:8000/docs
ReDoc       →  http://localhost:8000/redoc
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import connect_to_mongo, close_mongo_connection
from app.routers import auth_router, report_router, food_router, order_router, profile_router

settings = get_settings()


# ── Lifespan (startup / shutdown) ──────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application-level resources across the process lifetime."""
    await connect_to_mongo()
    yield
    await close_mongo_connection()


# ── App factory ────────────────────────────────────────────────────────────────

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="""
## MediPlate AI — Clinical Nutrition & Diet Planner API

This REST API powers the MediPlate AI application, providing services for:

- 🔐 **Authentication** — register, login, and profile management via JWT
- 📄 **Reports** — upload and track medical/nutrition report analysis
- 🥗 **Foods** — browse the nutrition catalogue with rich metadata
- 🍽️ **Restaurants** — discover health-certified restaurants
- 📦 **Orders** — place and track food deliveries

---
> ⚙️ **Note:** AI analysis endpoints (CrewAI, LangChain) are not yet active.
    """,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
    contact={
        "name": "MediPlate AI Support",
        "email": "support@mediplate.ai",
    },
    license_info={
        "name": "MIT",
    },
)


# ── CORS Middleware ────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routers ────────────────────────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(report_router)
app.include_router(food_router)
app.include_router(order_router)
app.include_router(profile_router)


# ── Health check ───────────────────────────────────────────────────────────────

@app.get(
    "/health",
    tags=["Health"],
    summary="Health check",
    description="Returns the current application status. Used by load balancers and monitoring.",
)
async def health_check():
    return JSONResponse(
        content={
            "status": "healthy",
            "app": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "environment": settings.ENVIRONMENT,
        }
    )


@app.get("/", tags=["Root"], include_in_schema=False)
async def root():
    return {
        "message": f"Welcome to {settings.APP_NAME} API",
        "docs": "/docs",
        "health": "/health",
    }
