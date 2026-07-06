/**
 * Auth API Service
 * =================
 * Connects to FastAPI /auth/* endpoints.
 *
 * Endpoints:
 *   POST /auth/register  → RegisterResponse
 *   POST /auth/login     → TokenResponse
 *   GET  /auth/profile   → UserProfileResponse
 */

import apiClient from './axios';

/**
 * Register a new user account.
 * @param {{ full_name: string, email: string, password: string, role?: string }} data
 * @returns {Promise<{ message: string, user: object }>}
 */
export const register = async (data) => {
  const response = await apiClient.post('/auth/register', {
    full_name: data.full_name,
    email: data.email,
    password: data.password,
    role: data.role || 'patient',
  });
  return response.data;
};

/**
 * Login with credentials and retrieve a JWT token.
 * @param {{ email: string, password: string }} data
 * @returns {Promise<{ access_token: string, token_type: string, expires_in: number }>}
 */
export const login = async (data) => {
  const response = await apiClient.post('/auth/login', {
    email: data.email,
    password: data.password,
  });
  return response.data;
};

/**
 * Fetch the current authenticated user's profile.
 * Requires a valid Bearer token (attached automatically by Axios interceptor).
 * @returns {Promise<UserProfileResponse>}
 */
export const getProfile = async () => {
  const response = await apiClient.get('/auth/profile');
  return response.data;
};

/**
 * Update the current authenticated user's profile.
 * @param {Object} data - Profile fields to update
 * @returns {Promise<ProfileResponse>}
 */
export const updateProfile = async (data) => {
  const response = await apiClient.put('/auth/profile', data);
  return response.data;
};
