import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';
import StarRating from '../../components/StarRating.jsx';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    api.get('/api/admin/reviews')
      .then((res) => setReviews(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function remove(id) {
    setBusyId(id);
    setError('');
    try {
      await api.delete(`/api/admin/reviews/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not delete review.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : reviews.length === 0 ? (
        <p className="muted">No reviews yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Rating</th><th>Comment</th><th>Customer</th><th>Electrician</th><th>Action</th></tr>
          </thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r.id}>
                <td><StarRating value={r.rating} /></td>
                <td>{r.comment || <span className="muted">—</span>}</td>
                <td>{r.customerName}</td>
                <td>{r.electricianName}</td>
                <td>
                  <button className="btn btn-small btn-secondary" disabled={busyId === r.id}
                          onClick={() => remove(r.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
