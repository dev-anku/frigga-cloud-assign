import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthLoading } from '../components/layout/AuthLoading.jsx';
import { useAuth } from '../context/auth-context.js';

export function GuestRoute() {
  const { status } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? '/dashboard';

  if (status === 'loading') {
    return <AuthLoading />;
  }

  if (status === 'authenticated') {
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}
