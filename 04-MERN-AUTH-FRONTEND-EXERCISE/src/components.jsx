import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './auth';

export function ErrorMessage({ children }) {
  return children ? <p className="error" role="alert">{children}</p> : null;
}

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <main className="center"><p>Restoring your session…</p></main>;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

export function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  if (loading) return <main className="center"><p>Checking your session…</p></main>;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

export function getErrorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  return error.response.data?.message || `Request failed (${error.response.status}).`;
}
