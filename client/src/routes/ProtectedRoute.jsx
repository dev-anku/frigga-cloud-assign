import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthLoading } from '../components/layout/AuthLoading.jsx';
import { useAuth } from '../context/auth-context.js';

export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <AuthLoading />;
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
