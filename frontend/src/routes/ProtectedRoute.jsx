import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

/**
 * Guards dashboard pages on the frontend.
 * - not logged in         -> redirect to /login (and come back after login)
 * - logged in, wrong role -> redirect to /unauthorized
 * The backend enforces the same rules with its protect/authorize middleware.
 */
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader text="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname, message: 'Please log in to continue.' }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
