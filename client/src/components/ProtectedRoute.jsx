import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HOME_BY_ROLE } from '../constants';
import Loader from './Loader';

/**
 * Guards routes.
 * - Not logged in  -> send to /login (remembering where they wanted to go)
 * - Wrong role     -> send to that role's home page
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { user, isCheckingSession } = useAuth();
  const location = useLocation();

  if (isCheckingSession) return <Loader label="Checking your session..." fullScreen />;

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
  }

  return <Outlet />;
}
