import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Services() {
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();
  // Customers (and visitors, who'll be sent to login first) can book.
  const canBook = !isLoggedIn || user.role === 'CUSTOMER';
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [categoryId, setCategoryId] = useState(''); // '' = all
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Load categories once on mount.
  useEffect(() => {
    api.get('/api/service-categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  // Load services whenever the selected category changes.
  useEffect(() => {
    setLoading(true);
    const url = categoryId ? `/api/services?categoryId=${categoryId}` : '/api/services';
    api.get(url)
      .then((res) => setServices(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [categoryId]);

  return (
    <div>
      <h2>Electrical services</h2>

      <div className="filter-row">
        <label>
          Filter by category
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.categoryName}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading services…</p>
      ) : services.length === 0 ? (
        <p className="muted">No services found.</p>
      ) : (
        <div className="grid">
          {services.map((s) => (
            <div key={s.id} className="card">
              <h3>{s.serviceName}</h3>
              <p className="tag">{s.categoryName}</p>
              <p>{s.description}</p>
              <p className="price">₹{s.basePrice}</p>
              {s.durationMinutes != null && (
                <p className="muted">~{s.durationMinutes} min</p>
              )}
              {canBook && (
                <button className="btn btn-small" onClick={() => navigate(`/book/${s.id}`)}>
                  Book this service
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
