import { Navigate, Outlet, useLocation } from 'react-router';

type FromLocation = { pathname: string; search?: string };
type LocationState = { from?: FromLocation };

const PublicRoute = () => {
  const token = localStorage.getItem('token');
  const location = useLocation();

  // If already logged in, don't allow visiting /login. Prefer redirecting back
  // to the originally requested protected route if present.
  const from = (location.state as LocationState | null)?.from;
  const redirectTo =
    (from?.pathname ? `${from.pathname}${from.search || ''}` : null) ??
    '/portfolio';

  if (token) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
