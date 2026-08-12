import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    api.get('/api/admin/payments')
      .then((res) => setPayments(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function refund(id) {
    setBusyId(id);
    setError('');
    try {
      await api.post(`/api/admin/payments/${id}/refund`);
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not refund.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : payments.length === 0 ? (
        <p className="muted">No payments yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>#</th><th>Booking</th><th>Service</th><th>Customer</th><th>Amount</th><th>Method</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.bookingId}</td>
                <td>{p.serviceName}</td>
                <td>{p.customerName}</td>
                <td>₹{p.amount}</td>
                <td>{p.paymentMethod}</td>
                <td>
                  <span className={`badge ${p.paymentStatus === 'SUCCESS' ? 'badge-COMPLETED'
                    : p.paymentStatus === 'REFUNDED' ? 'badge-CANCELLED' : 'badge-PENDING'}`}>
                    {p.paymentStatus}
                  </span>
                </td>
                <td>
                  {p.paymentStatus === 'SUCCESS' ? (
                    <button className="btn btn-small btn-secondary" disabled={busyId === p.id}
                            onClick={() => refund(p.id)}>
                      Refund
                    </button>
                  ) : (
                    <span className="muted small">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
