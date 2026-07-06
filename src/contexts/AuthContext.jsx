/**
 * AuthContext — JWT Authentication State Manager
 * ================================================
 * Provides:
 *   - token          : Raw JWT string (null when logged out)
 *   - user           : Decoded user profile object from /auth/profile
 *   - isAuthenticated: Boolean shorthand
 *   - isLoading      : True while validating an existing token on mount
 *   - authError      : Last auth-related error message string
 *   - login(email, password) → authenticates, stores token, fetches profile
 *   - signup(full_name, email, password, role) → registers then auto-logs in
 *   - logout()       → clears token + user
 *
 * Storage: JWT is persisted in localStorage under 'mediplate_token'.
 * The Axios interceptor (api/axios.js) reads this key automatically.
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, getProfile } from '../api/auth';
import { TOKEN_KEY } from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // starts loading until we validate existing token
  const [authError, setAuthError] = useState(null);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const persistToken = (newToken) => {
    setToken(newToken);
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  };

  const clearAuth = useCallback(() => {
    persistToken(null);
    setUser(null);
    setAuthError(null);
  }, []);

  // ── On-mount: validate stored token ─────────────────────────────────────────
  useEffect(() => {
    const validateToken = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        setIsLoading(false);
        return;
      }
      try {
        // Axios interceptor will attach the token automatically
        const profile = await getProfile();
        setUser(profile);
        setToken(storedToken);
      } catch {
        // Token is invalid or expired — clean up
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    validateToken();
  }, [clearAuth]);

  // ── Listen for global 401 events from Axios interceptor ─────────────────────
  useEffect(() => {
    const handle401 = () => {
      clearAuth();
    };
    window.addEventListener('mediplate:unauthorized', handle401);
    return () => window.removeEventListener('mediplate:unauthorized', handle401);
  }, [clearAuth]);

  // ── Auth Actions ─────────────────────────────────────────────────────────────

  /**
   * Login with email + password.
   * Stores JWT and fetches user profile on success.
   * Throws on invalid credentials (caller should catch for UI errors).
   */
  const login = async (email, password) => {
    setAuthError(null);
    try {
      const tokenData = await apiLogin({ email, password });
      persistToken(tokenData.access_token);
      // Fetch profile with the new token in place
      const profile = await getProfile();
      setUser(profile);
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please try again.';
      setAuthError(message);
      throw new Error(message);
    }
  };

  /**
   * Register a new account, then auto-login.
   * Throws on validation errors (caller should catch for UI errors).
   */
  const signup = async (full_name, email, password, role = 'patient') => {
    setAuthError(null);
    try {
      await apiRegister({ full_name, email, password, role });
    } catch (err) {
      // Registration-specific error (e.g. 409 email already taken)
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please try again.';
      setAuthError(message);
      throw new Error(message);
    }

    // Auto-login after successful registration (login() manages its own authError)
    await login(email, password);
  };

  /**
   * Log out the current user and clear all auth state.
   */
  const logout = () => {
    clearAuth();
  };

  // ── Context Value ────────────────────────────────────────────────────────────

  const value = {
    token,
    user,
    isAuthenticated: !!token && !!user,
    isLoading,
    authError,
    setAuthError,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
