/**
 * MediPlate AI — Centralized Axios API Client
 * =============================================
 * All frontend HTTP requests go through this instance.
 * - Base URL: http://localhost:8000
 * - Automatically attaches Bearer token from localStorage
 * - Handles 401 responses by clearing auth state
 */

import axios from 'axios';

const TOKEN_KEY = 'mediplate_token';

const apiClient = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// ── Request Interceptor ────────────────────────────────────────────────────────
// Automatically attach Authorization Bearer token on every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ───────────────────────────────────────────────────────
// On 401, clear invalid token so user is redirected to login
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Remove stale token — AuthContext will handle redirect via state change
      localStorage.removeItem(TOKEN_KEY);
      // Dispatch a custom event so AuthContext can react without circular imports
      window.dispatchEvent(new Event('mediplate:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export { TOKEN_KEY };
export default apiClient;
