/**
 * Restaurants API Service
 * ========================
 * Connects to FastAPI /restaurants endpoint.
 *
 * Endpoint:
 *   GET /restaurants  → RestaurantsListResponse
 */

import apiClient from './axios';

/**
 * Fetch paginated restaurant listings.
 * @param {{ page?: number, page_size?: number, city?: string, healthy_only?: boolean }} params
 * @returns {Promise<{ restaurants: object[], total: number, page: number, page_size: number }>}
 */
export const getRestaurants = async ({
  page = 1,
  page_size = 20,
  city = undefined,
  healthy_only = false,
} = {}) => {
  const response = await apiClient.get('/restaurants', {
    params: {
      page,
      page_size,
      healthy_only,
      ...(city ? { city } : {}),
    },
  });
  return response.data;
};
