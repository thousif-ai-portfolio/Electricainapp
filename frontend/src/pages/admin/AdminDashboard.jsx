import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';

function Stat({ label, value }) {
  return (
    <div className="card stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  return (
    <div>
      <div className="stat-grid">
        <Stat label="Customers" value={data.totalCustomers} />
        <Stat label="Electricians" value={data.totalElectricians} />
        <Stat label="Pending approvals" value={data.pendingApprovals} />
        <Stat label="Total bookings" value={data.totalBookings} />
        <Stat label="Payments" value={data.totalPayments} />
        <Stat label="Revenue" value={`₹${data.totalRevenue}`} />
      </div>

      <h3 className="section-title">Bookings by status</h3>
      <div className="grid">
        {Object.entries(data.bookingsByStatus).map(([status, count]) => (
          <div key={status} className="card stat">
            <div className="stat-value">{count}</div>
            <div className="stat-label">{status.replace('_', ' ')}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
