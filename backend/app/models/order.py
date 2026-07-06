from datetime import datetime
from typing import Optional
from app.models.base import MongoBaseModel, PyObjectId
from pydantic import Field


class OrderItemModel(MongoBaseModel):
    """A single line-item inside an order."""

    food_id: PyObjectId
    food_name: str
    quantity: int
    unit_price: float
    total_price: float


class OrderModel(MongoBaseModel):
    """Represents a food order placed by a user."""

    user_id: PyObjectId
    restaurant_id: PyObjectId
    restaurant_name: str
    items: list[OrderItemModel] = []
    subtotal: float
    delivery_fee: float = 0.0
    total_amount: float
    status: str = "pending"           # pending | confirmed | preparing | delivered | cancelled
    delivery_address: str
    notes: Optional[str] = None
    ordered_at: datetime = Field(default_factory=datetime.utcnow)
    estimated_delivery: Optional[datetime] = None
    warnings: list[dict] = []
    overall_order_score: str = "Healthy"
    healthy_alternatives: list[str] = []

