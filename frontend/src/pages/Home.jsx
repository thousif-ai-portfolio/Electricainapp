import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Home() {
  const { user, isLoggedIn } = useAuth();

  return (
    <div className="hero">
      <h1>⚡ Find a trusted electrician</h1>
      <p className="muted">
        Browse services, book a professional, track the job, pay, and leave a review.
      </p>

      {!isLoggedIn && (
        <div className="hero-actions">
          <Link className="btn" to="/register">Get started</Link>
          <Link className="btn btn-secondary" to="/services">Browse services</Link>
        </div>
      )}

      {isLoggedIn && user.role === 'CUSTOMER' && (
        <div className="hero-actions">
          <Link className="btn" to="/book">Book a service</Link>
          <Link className="btn btn-secondary" to="/my-bookings">My bookings</Link>
        </div>
      )}

      {isLoggedIn && user.role === 'ELECTRICIAN' && (
        <div className="hero-actions">
          <Link className="btn" to="/electrician">Go to dashboard</Link>
          <Link className="btn btn-secondary" to="/electrician/profile">Edit profile</Link>
        </div>
      )}
    </div>
  );
}
