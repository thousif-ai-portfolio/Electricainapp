import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';
import { SkeletonCards } from '../../components/Skeleton.jsx';
import { money } from '../../utils/format.js';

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
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/api/admin/dashboard'), api.get('/api/admin/analytics')])
      .then(([dash, ana]) => {
        setData(dash.data);
        setAnalytics(ana.data);
      })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <SkeletonCards count={4} />;

  const maxDay = analytics ? Math.max(...analytics.bookingsByDay.map((d) => d.count), 1) : 1;
  const maxMonth = analytics ? Math.max(...analytics.revenueByMonth.map((m) => Number(m.amount)), 1) : 1;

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

      {analytics && (
        <>
          <h3 className="section-title">Bookings — last 14 days</h3>
          <div className="card column-chart">
            {analytics.bookingsByDay.map((d) => (
              <div key={d.date} className="column-item" title={`${d.date}: ${d.count}`}>
                <span className="column-count">{d.count > 0 ? d.count : ''}</span>
                <div
                  className="column-bar"
                  style={{ height: `${(d.count / maxDay) * 100}%` }}
                />
                <span className="column-label">{d.date.slice(8)}</span>
              </div>
            ))}
          </div>

          <h3 className="section-title">Revenue by month</h3>
          {analytics.revenueByMonth.length === 0 ? (
            <p className="muted">No successful payments yet.</p>
          ) : (
            <div className="bar-chart card">
              {analytics.revenueByMonth.map((m) => (
                <div key={m.month} className="bar-row">
                  <span className="bar-label">{m.month}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(Number(m.amount) / maxMonth) * 100}%` }}
                    />
                  </div>
                  <span className="bar-value">{money(m.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
