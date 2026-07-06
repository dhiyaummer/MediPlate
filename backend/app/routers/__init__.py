from .auth import router as auth_router
from .report import router as report_router
from .food import router as food_router
from .order import router as order_router
from .profile import router as profile_router

__all__ = ["auth_router", "report_router", "food_router", "order_router", "profile_router"]