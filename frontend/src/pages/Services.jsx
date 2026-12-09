import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { SkeletonCards } from '../components/Skeleton.jsx';
import Icon, { categoryIcon } from '../components/Icon.jsx';
import { money } from '../utils/format.js';

export default function Services() {
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();
  // Customers (and visitors, who'll be sent to login first) can book.
  const canBook = !isLoggedIn || user.role === 'CUSTOMER';

  // The category lives in the URL so links from the home page land pre-filtered
  // and the browser back button restores what you were looking at.
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get('categoryId') || '';

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  // Seeded from ?q= so the home page hero can hand its term over. Kept in local
  // state afterwards — typing shouldn't push a history entry per keystroke.
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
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
    setError('');
    const url = categoryId ? `/api/services?categoryId=${categoryId}` : '/api/services';
    api.get(url)
      .then((res) => setServices(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [categoryId]);

  function setCategory(value) {
    if (value) setSearchParams({ categoryId: value });
    else setSearchParams({});
  }

  // Free-text search runs client-side over the loaded list — instant, and the
  // catalog is small enough that a round trip per keystroke would be worse.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter((s) =>
      s.serviceName.toLowerCase().includes(q)
      || (s.description || '').toLowerCase().includes(q)
      || (s.categoryName || '').toLowerCase().includes(q));
  }, [services, query]);

  return (
    <div>
      <h2>Electrical services</h2>

      <div className="filter-bar">
        <label className="search-field">
          Search
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. fan, geyser, wiring…"
          />
        </label>
        <label>
          Category
          <select value={categoryId} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.categoryName}</option>
            ))}
          </select>
        </label>
        {(query || categoryId) && (
          <button className="btn-link" onClick={() => { setQuery(''); setCategory(''); }}>
            Clear
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <SkeletonCards count={6} />
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="socket" /></span>
          <h3>No services match that</h3>
          <p className="muted">
            {query
              ? <>Nothing found for “{query}”. Try a broader word, like “fan” or “wiring”.</>
              : 'No services in this category yet.'}
          </p>
          {(query || categoryId) && (
            <button className="btn btn-secondary" onClick={() => { setQuery(''); setCategory(''); }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="muted small">{visible.length} service{visible.length > 1 ? 's' : ''}</p>
          <div className="grid">
            {visible.map((s) => (
              <div key={s.id} className="card card-interactive service-card">
                <div className="service-card-head">
                  <span className="service-card-icon">
                    <Icon name={categoryIcon(s.categoryName)} />
                  </span>
                  <div>
                    <h3>{s.serviceName}</h3>
                    <span className="tag">{s.categoryName}</span>
                  </div>
                </div>

                {s.description && <p className="service-card-desc">{s.description}</p>}

                <div className="service-card-foot">
                  <span className="price-from">
                    <span className="price-from-label">From</span>
                    <span className="price">{money(s.basePrice)}</span>
                  </span>
                  {s.durationMinutes != null && (
                    <span className="service-meta">
                      <Icon name="clock" size={14} />
                      {s.durationMinutes} min
                    </span>
                  )}
                </div>

                {canBook && (
                  <button className="btn btn-small" onClick={() => navigate(`/book/${s.id}`)}>
                    Book this service
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
