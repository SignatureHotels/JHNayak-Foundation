import { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { AUTH_LOGOUT_EVENT } from '../utils/auth-events';
import type { AuthLogoutDetail } from '../utils/auth-events';

const ProtectedRoute = () => {
  const token = localStorage.getItem('token');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (evt: Event) => {
      const custom = evt as CustomEvent<AuthLogoutDetail>;
      console.log('custom', custom);
      // We only really need to react for session-expired; other reasons can still redirect.
      if (custom.detail?.reason === 'session-expired') {
        navigate('/login', { replace: true, state: { from: location } });
      }
    };

    window.addEventListener(AUTH_LOGOUT_EVENT, handler);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, handler);
  }, [location, navigate]);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
