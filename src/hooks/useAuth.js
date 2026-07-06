/**
 * useAuth — Convenience hook for consuming AuthContext
 * =====================================================
 * Re-exports the useAuth hook from AuthContext for convenient imports.
 *
 * Usage:
 *   import { useAuth } from '../hooks/useAuth';
 *   const { user, login, logout, isAuthenticated } = useAuth();
 */

export { useAuth } from '../contexts/AuthContext';
