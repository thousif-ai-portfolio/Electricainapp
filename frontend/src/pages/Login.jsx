import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { errorMessage } from '../api/client.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      // Send the user somewhere sensible based on their role.
      const from = location.state?.from;
      if (from) navigate(from);
      else if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'ELECTRICIAN') navigate('/electrician');
      else navigate('/');
    } catch (err) {
      setError(errorMessage(err, 'Login failed — check your email and password.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card form-card">
      <h2>Login</h2>
      {location.state?.resetDone && (
        <p className="success">Password changed — log in with your new password.</p>
      )}
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Logging in…' : 'Login'}
        </button>
      </form>
      <p className="muted">
        <Link to="/forgot-password">Forgot password?</Link>
      </p>
      <p className="muted">
        No account? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
}
