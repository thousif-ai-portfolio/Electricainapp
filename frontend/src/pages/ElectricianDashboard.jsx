import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { useToast } from '../components/ToastContext.jsx';
import { SkeletonList } from '../components/Skeleton.jsx';
import { exactDate, friendlyDate, money, prettyStatus } from '../utils/format.js';

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status.replace('_', ' ')}</span>;
}

// The status transitions the backend allows (see BookingService.validateTransition):
//   ACCEPTED    -> IN_PROGRESS (or CANCELLED)
//   IN_PROGRESS -> COMPLETED
// Accept/reject are separate endpoints for PENDING bookings.
function nextActions(status) {
  switch (status) {
    case 'ACCEPTED':
      return [{ label: 'Start job', to: 'IN_PROGRESS' }];
    case 'IN_PROGRESS':
      return [{ label: 'Mark completed', to: 'COMPLETED' }];
    default:
      return [];
  }
}

export default function ElectricianDashboard() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    api.get('/api/bookings/electrician/me')
      .then((res) => setBookings(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function run(promise, id, successMsg) {
    setBusyId(id);
    setError('');
    try {
      await promise;
      if (successMsg) toast.success(successMsg);
      load();
    } catch (err) {
      toast.error(errorMessage(err, 'Action failed.'));
    } finally {
      setBusyId(null);
    }
  }

  const accept = (id) => run(api.patch(`/api/bookings/${id}/accept`), id, 'Booking accepted ✓');
  const reject = (id) => run(api.patch(`/api/bookings/${id}/reject`), id, 'Booking rejected');
  const setStatus = (id, status) =>
    run(api.patch(`/api/bookings/${id}/status`, { status }), id,
        status === 'COMPLETED' ? 'Job completed ✓' : 'Job started ✓');

  // Split into "needs attention" (pending) and the rest for a clearer layout.
  const pending = useMemo(() => bookings.filter((b) => b.status === 'PENDING'), [bookings]);
  const others = useMemo(() => bookings.filter((b) => b.status !== 'PENDING'), [bookings]);

  function Card({ b }) {
    const busy = busyId === b.id;
    return (
      <div className="card">
        <div className="card-head">
          <h3>{b.serviceName}</h3>
          <StatusBadge status={b.status} />
        </div>
        <p className="muted">
          Customer: {b.customerName}
          {b.contactPhone && ` · 📞 ${b.contactPhone}`}
        </p>
        <p title={exactDate(b.bookingDate)}>{friendlyDate(b.bookingDate)}</p>
        {b.preferredTime && <p className="muted">Preferred: {b.preferredTime}</p>}
        {b.problemDescription && <p>{b.problemDescription}</p>}
        <p className="muted">{b.addressCity}</p>
        {b.totalAmount != null && <p className="price">{money(b.totalAmount)}</p>}

        <div className="actions">
          {b.status === 'PENDING' && (
            <>
              <button className="btn btn-small" disabled={busy} onClick={() => accept(b.id)}>
                Accept
              </button>
              <button className="btn btn-small btn-secondary" disabled={busy} onClick={() => reject(b.id)}>
                Reject
              </button>
            </>
          )}
          {nextActions(b.status).map((a) => (
            <button key={a.to} className="btn btn-small" disabled={busy} onClick={() => setStatus(b.id, a.to)}>
              {a.label}
            </button>
          ))}
          <Link className="btn-link" to={`/bookings/${b.id}`}>View details</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2>Electrician dashboard</h2>
      {error && <p className="error">{error}</p>}

      {loading ? (
        <SkeletonList count={3} />
      ) : (
        <>
          <section>
            <h3 className="section-title">New requests {pending.length > 0 && `(${pending.length})`}</h3>
            {pending.length === 0 ? (
              <p className="muted">No pending requests right now.</p>
            ) : (
              <div className="grid">{pending.map((b) => <Card key={b.id} b={b} />)}</div>
            )}
          </section>

          <section>
            <h3 className="section-title">Active &amp; past jobs</h3>
            {others.length === 0 ? (
              <p className="muted">Nothing here yet.</p>
            ) : (
              <div className="grid">{others.map((b) => <Card key={b.id} b={b} />)}</div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
