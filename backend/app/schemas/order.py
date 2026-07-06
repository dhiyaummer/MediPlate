from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ── Request ────────────────────────────────────────────────────────────────────

class OrderItemRequest(BaseModel):
    food_id: str
    quantity: int = Field(..., ge=1)


class CreateOrderRequest(BaseModel):
    restaurant_id: str
    items: list[OrderItemRequest] = Field(..., min_length=1)
    delivery_address: str
    notes: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "restaurant_id": "64b0f9e3c3a1e2b3d4e5f601",
                "items": [{"food_id": "64b0f9e3c3a1e2b3d4e5f602", "quantity": 2}],
                "delivery_address": "123 Wellness Ave, Bangalore",
                "notes": "No onions please.",
            }
        }


# ── Response ───────────────────────────────────────────────────────────────────

class OrderItemResponse(BaseModel):
    food_id: str
    food_name: str
    quantity: int
    unit_price: float
    total_price: float


class OrderWarning(BaseModel):
    food: str
    reason: str


class OrderResponse(BaseModel):
    id: str
    restaurant_id: str
    restaurant_name: str
    items: list[OrderItemResponse]
    subtotal: float
    delivery_fee: float
    total_amount: float
    status: str
    delivery_address: str
    notes: Optional[str] = None
    ordered_at: datetime
    estimated_delivery: Optional[datetime] = None
    warnings: list[OrderWarning] = []
    overall_order_score: str = "Healthy"
    healthy_alternatives: list[str] = []
    health_score: Optional[int] = None
    total_calories: Optional[float] = None
    total_nutrients: Optional[dict] = None
    rider_name: Optional[str] = None
    rider_phone: Optional[str] = None


class OrderTrackingResponse(BaseModel):
    order_id: str
    current_status: str
    estimated_delivery: datetime
    delivery_address: str
    timeline: list[dict]
    rider_name: str
    rider_phone: str


class CheckoutValidationResponse(BaseModel):
    can_proceed: bool
    error: Optional[str] = None
    warnings: list[dict] = []
    ai_recommendations: list[dict] = []
    calories: Optional[dict] = None
    nutrients: Optional[dict] = None
    health_score: int = 100


class CreateOrderResponse(BaseModel):
    success: bool
    warnings: list[OrderWarning] = []
    healthy_alternatives: list[str] = []
    overall_order_score: str
    order: OrderResponse


class OrdersListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    orders: list[OrderResponse]

