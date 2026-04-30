import { Navigate, Outlet, useLocation } from 'react-router';
import { LoadingFallbackPage } from '../components';
import { useAuthState } from '../providers/AuthProvider';

const ProtectedRoute = () => {
  const { isAuthenticated, isBootstrapping } = useAuthState();
  const location = useLocation();

  if (isBootstrapping) {
    return <LoadingFallbackPage />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
