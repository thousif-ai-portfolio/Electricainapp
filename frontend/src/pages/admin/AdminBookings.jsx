import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';
import { SkeletonTable } from '../../components/Skeleton.jsx';
import Pager from '../../components/Pager.jsx';

const STATUSES = ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    const params = new URLSearchParams({ page, size: 10 });
    if (status) params.set('status', status);
    api.get(`/api/admin/bookings?${params}`)
      .then((res) => {
        setBookings(res.data.content);
        setTotalPages(res.data.totalPages);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [status, page]);

  // Reset the page in the same event as the filter change, so only ONE request
  // fires. Doing it in a separate effect fired a stale-page request first, and
  // whichever response landed last won.
  function changeStatus(value) {
    setStatus(value);
    setPage(0);
  }

  return (
    <div>
      <div className="filter-row">
        <label>Filter by status
          <select value={status} onChange={(e) => changeStatus(e.target.value)}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <SkeletonTable rows={6} columns={5} />
      ) : bookings.length === 0 ? (
        <p className="muted">No bookings.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>#</th><th>Service</th><th>Customer</th><th>Electrician</th><th>When</th><th>City</th><th>Amount</th><th>Status</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.serviceName}</td>
                <td>{b.customerName}</td>
                <td>{b.electricianName || '—'}</td>
                <td>{new Date(b.bookingDate).toLocaleString()}</td>
                <td>{b.addressCity}</td>
                <td>{b.totalAmount != null ? `₹${b.totalAmount}` : '—'}</td>
                <td><span className={`badge badge-${b.status}`}>{b.status.replace('_', ' ')}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={page} totalPages={totalPages} onPage={setPage} />
    </div>
  );
}
