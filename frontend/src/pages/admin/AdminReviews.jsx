import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';
import { SkeletonTable } from '../../components/Skeleton.jsx';
import StarRating from '../../components/StarRating.jsx';
import Pager from '../../components/Pager.jsx';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    api.get(`/api/admin/reviews?page=${page}&size=10`)
      .then((res) => {
        setReviews(res.data.content);
        setTotalPages(res.data.totalPages);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [page]);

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
        <SkeletonTable rows={6} columns={5} />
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
      <Pager page={page} totalPages={totalPages} onPage={setPage} />
    </div>
  );
}
