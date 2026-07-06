from fastapi import APIRouter, Query
from app.schemas.order import (
    CreateOrderRequest,
    CreateOrderResponse,
    OrdersListResponse,
    OrderTrackingResponse,
    CheckoutValidationResponse,
)
from app.dependencies import DatabaseDep, CurrentUserDep
from app.services.order_service import (
    create_order,
    list_orders,
    get_order_tracking,
    validate_checkout,
    update_order_status,
)

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post(
    "",
    response_model=CreateOrderResponse,
    status_code=201,
    summary="Place a new food order",
    description=(
        "Creates an order at the specified restaurant for the authenticated user. "
        "Requires authentication. "
        "Full pricing and delivery estimation will be added in a future release."
    ),
)
async def post_order(
    payload: CreateOrderRequest,
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    user_id = str(current_user["_id"])
    return await create_order(db, user_id, payload)


@router.get(
    "",
    response_model=OrdersListResponse,
    summary="List all orders for the authenticated user",
    description=(
        "Returns a paginated, newest-first list of all orders placed by the current user. "
        "Requires authentication."
    ),
)
async def get_orders(
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
):
    user_id = str(current_user["_id"])
    return await list_orders(db, user_id, page, page_size)


@router.get(
    "/{order_id}/tracking",
    response_model=OrderTrackingResponse,
    summary="Get delivery tracking for an order",
    description=(
        "Returns real-time delivery tracking information including status, "
        "estimated delivery time, and rider details. "
        "Requires authentication."
    ),
)
async def get_order_tracking_endpoint(
    order_id: str,
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    user_id = str(current_user["_id"])
    return await get_order_tracking(db, user_id, order_id)


@router.post(
    "/validate-checkout",
    response_model=CheckoutValidationResponse,
    summary="Validate checkout before order placement",
    description=(
        "Validates the order for medical compatibility, calorie analysis, "
        "and generates health warnings. "
        "Requires authentication."
    ),
)
async def post_validate_checkout(
    payload: CreateOrderRequest,
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    user_id = str(current_user["_id"])
    return await validate_checkout(db, user_id, payload)


@router.patch(
    "/{order_id}/status",
    summary="Update order status",
    description=(
        "Updates the status of an order. "
        "Valid statuses: placed, confirmed, preparing, on_the_way, delivered, cancelled. "
        "Requires authentication."
    ),
)
async def patch_order_status(
    order_id: str,
    status: str = Query(..., description="New order status"),
    current_user: CurrentUserDep = None,
    db: DatabaseDep = None,
):
    success = await update_order_status(db, order_id, status)
    return {"success": success, "order_id": order_id, "status": status}
