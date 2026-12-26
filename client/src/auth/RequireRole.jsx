import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Alert } from '../components/ui.jsx';
import { useAuth } from './AuthContext.js';

/**
 * Hides pages from the wrong role. This is only for a clear interface: the real check is in the
 * Node and PHP APIs, which refuse the request whatever the browser shows.
 */
export default function RequireRole({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="text-slate-600">Loading...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) {
    return <Alert>Your account does not have access to this page.</Alert>;
  }
  return <Outlet />;
}
