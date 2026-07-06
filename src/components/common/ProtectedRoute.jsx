/**
 * ProtectedRoute — Guards dashboard routes behind authentication.
 * ================================================================
 * - If auth is still loading (validating stored token), shows a full-page spinner.
 * - If not authenticated, redirects to /login preserving the intended destination.
 * - If authenticated, renders children normally.
 */

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Activity, Loader2 } from 'lucide-react';

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 gap-4">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-600/20 border border-rose-500/30">
          <Activity className="w-8 h-8 text-rose-400" />
        </div>
        <Loader2 className="w-6 h-6 text-rose-400 animate-spin" />
        <p className="text-sm text-slate-500">Loading MediPlate AI…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Preserve the attempted URL so user is redirected back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
