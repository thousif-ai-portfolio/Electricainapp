import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">⚡ Electrician App</Link>

      <div className="nav-links">
        <Link to="/services">Services</Link>
        <Link to="/electricians">Electricians</Link>

        {/* Customer-only links */}
        {isLoggedIn && user.role === 'CUSTOMER' && (
          <>
            <Link to="/my-bookings">My Bookings</Link>
            <Link to="/addresses">Addresses</Link>
          </>
        )}

        {/* Electrician-only links */}
        {isLoggedIn && user.role === 'ELECTRICIAN' && (
          <>
            <Link to="/electrician">Dashboard</Link>
            <Link to="/electrician/profile">Profile</Link>
          </>
        )}

        {/* Admin-only link */}
        {isLoggedIn && user.role === 'ADMIN' && (
          <Link to="/admin">Admin</Link>
        )}

        {isLoggedIn ? (
          <>
            <span className="nav-user">{user.name} ({user.role})</span>
            <button className="btn-link" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
