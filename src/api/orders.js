/**
 * Orders API Service
 * ===================
 * Connects to FastAPI /orders/* endpoints.
 *
 * Endpoints:
 *   POST /orders  → CreateOrderResponse
 *   GET  /orders  → OrdersListResponse
 *   GET  /orders/{id}/tracking  → OrderTrackingResponse
 *   POST /orders/validate-checkout  → CheckoutValidationResponse
 *   PATCH /orders/{id}/status  → Status update
 */

import apiClient from './axios';

/**
 * Place a new food order at a restaurant.
 * @param {{ restaurant_id: string, items: Array<{ food_id: string, quantity: number }>, notes?: string }} payload
 * @returns {Promise<{ order_id: string, status: string, message: string }>}
 */
export const createOrder = async (payload) => {
  const response = await apiClient.post('/orders', payload);
  return response.data;
};

/**
 * Fetch all orders placed by the authenticated user.
 * @param {{ page?: number, page_size?: number }} params
 * @returns {Promise<{ orders: object[], total: number, page: number, page_size: number }>}
 */
export const getOrders = async ({ page = 1, page_size = 10 } = {}) => {
  const response = await apiClient.get('/orders', {
    params: { page, page_size },
  });
  return response.data;
};

/**
 * Get delivery tracking information for an order.
 * @param {string} orderId - The order ID
 * @returns {Promise<{ order_id: string, current_status: string, estimated_delivery: string, delivery_address: string, timeline: array, rider_name: string, rider_phone: string }>}
 */
export const getOrderTracking = async (orderId) => {
  const response = await apiClient.get(`/orders/${orderId}/tracking`);
  return response.data;
};

/**
 * Validate checkout before placing an order.
 * @param {{ restaurant_id: string, items: Array<{ food_id: string, quantity: number }>, notes?: string }} payload
 * @returns {Promise<{ can_proceed: boolean, error?: string, warnings: array, ai_recommendations: array, calories: object, nutrients: object, health_score: number }>}
 */
export const validateCheckout = async (payload) => {
  const response = await apiClient.post('/orders/validate-checkout', payload);
  return response.data;
};

/**
 * Update order status.
 * @param {string} orderId - The order ID
 * @param {string} status - New status (placed, confirmed, preparing, on_the_way, delivered, cancelled)
 * @returns {Promise<{ success: boolean, order_id: string, status: string }>}
 */
export const updateOrderStatus = async (orderId, status) => {
  const response = await apiClient.patch(`/orders/${orderId}/status`, null, {
    params: { status },
  });
  return response.data;
};
