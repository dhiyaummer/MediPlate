/**
 * Foods API Service
 * ==================
 * Connects to FastAPI /foods, /food/meal-plan, and /food/{id}/evaluate endpoints.
 *
 * Endpoints:
 *   GET /foods  → FoodsListResponse
 *   GET /food/meal-plan  → PersonalizedRecommendationResponse
 *   GET /food/{id}/evaluate  → FoodEvaluationResponse
 */

import apiClient from './axios';

/**
 * Fetch paginated food items from the nutrition catalogue.
 * @param {{ page?: number, page_size?: number, category?: string, search?: string }} params
 * @returns {Promise<{ foods: object[], total: number, page: number, page_size: number }>}
 */
export const getFoods = async ({
  page = 1,
  page_size = 20,
  category = undefined,
  search = undefined,
} = {}) => {
  const response = await apiClient.get('/foods', {
    params: {
      page,
      page_size,
      ...(category ? { category } : {}),
      ...(search ? { search } : {}),
    },
  });
  return response.data;
};

/**
 * Fetch personalized daily meal plan based on medical analysis.
 * @returns {Promise<PersonalizedRecommendationResponse>}
 */
export const getRecommendations = async () => {
  const response = await apiClient.get('/food/meal-plan');
  return response.data;
};

/**
 * Evaluate a food item against user's medical profile.
 * @param {string} foodId - The food item ID
 * @returns {Promise<FoodEvaluationResponse>}
 */
export const evaluateFood = async (foodId) => {
  const response = await apiClient.get(`/food/${foodId}/evaluate`);
  return response.data;
};
