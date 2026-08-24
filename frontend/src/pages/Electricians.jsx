import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import StarRating from '../components/StarRating.jsx';
import Icon from '../components/Icon.jsx';
import { SkeletonCards } from '../components/Skeleton.jsx';
import { imageUrl, money } from '../utils/format.js';

// One electrician card. Average rating and review count arrive with the listing;
// the full profile lives on its own page.
function ElectricianCard({ e }) {
  const photo = imageUrl(e.profileImage);

  return (
    <div className="card electrician-card">
      <div className="avatar-row">
        {photo
          ? <img className="avatar" src={photo} alt={e.name} />
          : <div className="avatar avatar-placeholder"><Icon name="user" /></div>}
        <div>
          <h3>{e.name}</h3>
          {e.experienceYears != null && (
            <p className="muted small">{e.experienceYears} yrs experience</p>
          )}
        </div>
      </div>

      <div className="rating-row">
        <StarRating value={e.averageRating || 0} />
        <span className="muted small">
          {e.reviewCount > 0
            ? `${e.averageRating.toFixed(1)} (${e.reviewCount})`
            : 'No ratings yet'}
        </span>
      </div>

      {e.about && <p className="clamp-3">{e.about}</p>}

      {e.priceForService != null && (
        <p className="price">{money(e.priceForService)} <span className="muted small">for this service</span></p>
      )}

      <Link className="btn btn-small btn-secondary" to={`/electricians/${e.id}`}>
        View profile
      </Link>
    </div>
  );
}

export default function Electricians() {
  const [electricians, setElectricians] = useState([]);
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [minRating, setMinRating] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Load the service catalog once, for the filter dropdown.
  useEffect(() => {
    api.get('/api/services')
      .then((res) => setServices(res.data))
      .catch(() => setServices([]));
  }, []);

  // Reload electricians whenever a filter changes.
  useEffect(() => {
    setLoading(true);
    setError(''); // clear any error from the previous filter combination
    const params = new URLSearchParams();
    if (serviceId) params.set('serviceId', serviceId);
    if (minRating) params.set('minRating', minRating);
    const qs = params.toString();
    api.get('/api/electricians' + (qs ? `?${qs}` : ''))
      .then((res) => setElectricians(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [serviceId, minRating]);

  const filtered = serviceId || minRating;

  return (
    <div>
      <h2>Approved electricians</h2>

      <div className="filter-bar">
        <label>Service
          <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
            <option value="">Any service</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.serviceName}</option>
            ))}
          </select>
        </label>
        <label>Minimum rating
          <select value={minRating} onChange={(e) => setMinRating(e.target.value)}>
            <option value="">Any rating</option>
            <option value="4">4★ &amp; up</option>
            <option value="3">3★ &amp; up</option>
            <option value="2">2★ &amp; up</option>
          </select>
        </label>
        {filtered && (
          <button className="btn-link" onClick={() => { setServiceId(''); setMinRating(''); }}>
            Clear filters
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <SkeletonCards count={6} />
      ) : electricians.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="user" /></span>
          <h3>{filtered ? 'No electricians match these filters' : 'No approved electricians yet'}</h3>
          <p className="muted">
            {filtered
              ? 'Try widening the service or lowering the minimum rating.'
              : 'Check back soon — new electricians are approved regularly.'}
          </p>
          {filtered && (
            <button className="btn btn-secondary"
                    onClick={() => { setServiceId(''); setMinRating(''); }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid">
          {electricians.map((e) => <ElectricianCard key={e.id} e={e} />)}
        </div>
      )}
    </div>
  );
}
