import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import { SkeletonList } from '../components/Skeleton.jsx';
import { exactDate, friendlyDate, money } from '../utils/format.js';

// Earnings dashboard: totals, a simple per-month bar chart (pure CSS), and the
// list of paid jobs. Data comes from successful payments on my bookings.
export default function ElectricianEarnings() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/electricians/me/earnings')
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <SkeletonList count={3} />;

  const maxMonth = Math.max(...data.byMonth.map((m) => Number(m.amount)), 1);

  return (
    <div>
      <h2>My earnings</h2>

      <div className="stat-grid">
        <div className="card stat">
          <div className="stat-value">{money(data.totalEarned)}</div>
          <div className="stat-label">Total earned</div>
        </div>
        <div className="card stat">
          <div className="stat-value">{data.totalJobs}</div>
          <div className="stat-label">Paid jobs</div>
        </div>
        <div className="card stat">
          <div className="stat-value">
            {money(data.totalJobs > 0 ? Number(data.totalEarned) / data.totalJobs : 0)}
          </div>
          <div className="stat-label">Average per job</div>
        </div>
      </div>

      {data.byMonth.length > 0 && (
        <>
          <h3 className="section-title">By month</h3>
          <div className="bar-chart card">
            {data.byMonth.map((m) => (
              <div key={m.month} className="bar-row">
                <span className="bar-label">{m.month}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(Number(m.amount) / maxMonth) * 100}%` }}
                  />
                </div>
                <span className="bar-value">{money(m.amount)} · {m.jobs} job{m.jobs > 1 ? 's' : ''}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 className="section-title">Paid jobs</h3>
      {data.jobs.length === 0 ? (
        <p className="muted">No payments received yet — complete a job and get paid to see it here.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Booking</th><th>Service</th><th>Customer</th><th>Amount</th><th>Paid at</th></tr>
          </thead>
          <tbody>
            {data.jobs.map((j) => (
              <tr key={j.bookingId + '-' + j.paidAt}>
                <td>#{j.bookingId}</td>
                <td>{j.serviceName}</td>
                <td>{j.customerName}</td>
                <td><strong>{money(j.amount)}</strong></td>
                <td title={exactDate(j.paidAt)}>{friendlyDate(j.paidAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
