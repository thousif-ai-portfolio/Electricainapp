import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import StarRating from '../components/StarRating.jsx';

// Card for one electrician. Fetches that electrician's average rating + reviews
// lazily (only this card's data), keeping the parent list simple.
function ElectricianCard({ e }) {
  const [rating, setRating] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [showReviews, setShowReviews] = useState(false);

  useEffect(() => {
    api.get(`/api/electricians/${e.id}/rating`)
      .then((res) => setRating(res.data.averageRating))
      .catch(() => setRating(0));
  }, [e.id]);

  function toggleReviews() {
    if (!showReviews && reviews.length === 0) {
      api.get(`/api/electricians/${e.id}/reviews`)
        .then((res) => setReviews(res.data))
        .catch(() => setReviews([]));
    }
    setShowReviews((v) => !v);
  }

  return (
    <div className="card">
      <h3>{e.name}</h3>
      {e.experienceYears != null && (
        <p className="muted">{e.experienceYears} yrs experience</p>
      )}
      {e.about && <p>{e.about}</p>}

      <div className="rating-row">
        <StarRating value={rating || 0} />
        <span className="muted">
          {rating ? rating.toFixed(1) : 'No ratings yet'}
        </span>
      </div>

      <button className="btn-link" onClick={toggleReviews}>
        {showReviews ? 'Hide reviews' : 'View reviews'}
      </button>

      {showReviews && (
        <div className="reviews">
          {reviews.length === 0 ? (
            <p className="muted">No reviews yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="review">
                <StarRating value={r.rating} />
                <p>{r.comment}</p>
                <p className="muted small">— {r.customerName}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function Electricians() {
  const [electricians, setElectricians] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/electricians')
      .then((res) => setElectricians(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2>Approved electricians</h2>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : electricians.length === 0 ? (
        <p className="muted">No approved electricians yet.</p>
      ) : (
        <div className="grid">
          {electricians.map((e) => <ElectricianCard key={e.id} e={e} />)}
        </div>
      )}
    </div>
  );
}
