import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

// Wrap any page that requires login. Optionally restrict to specific roles.
// Usage: <ProtectedRoute roles={['CUSTOMER']}><CustomerBookings /></ProtectedRoute>
export default function ProtectedRoute({ children, roles }) {
  const { user, isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    // Send them to login, remembering where they were headed.
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    // Logged in but wrong role — bounce to the home page.
    return <Navigate to="/" replace />;
  }

  return children;
}
