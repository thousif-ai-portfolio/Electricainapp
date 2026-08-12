import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';

const STATUSES = ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    const url = status ? `/api/admin/bookings?status=${status}` : '/api/admin/bookings';
    api.get(url)
      .then((res) => setBookings(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [status]);

  return (
    <div>
      <div className="filter-row">
        <label>Filter by status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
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
    </div>
  );
}
