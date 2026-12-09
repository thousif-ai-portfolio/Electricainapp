import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/ToastContext.jsx';
import { SkeletonList } from '../components/Skeleton.jsx';
import { exactDate, friendlyDate, imageUrl, money, prettyStatus, shortTime } from '../utils/format.js';

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status.replace('_', ' ')}</span>;
}

// Full booking view: /bookings/:id — details plus the status-history timeline
// recorded in booking_status_history. Customers can cancel from here too.
export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [b, setB] = useState(null);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  function load() {
    api.get(`/api/bookings/${id}`)
      .then((res) => setB(res.data))
      .catch((err) => setError(errorMessage(err)));
  }

  useEffect(load, [id]);

  async function cancelBooking() {
    if (!window.confirm('Cancel this booking?')) return;
    setCancelling(true);
    try {
      await api.patch(`/api/bookings/${id}/cancel`);
      toast.success('Booking cancelled');
      load();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not cancel.'));
    } finally {
      setCancelling(false);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!b) return <SkeletonList count={2} />;

  const canCancel = user.role === 'CUSTOMER' && ['PENDING', 'ACCEPTED'].includes(b.status);

  return (
    <div>
      <button className="btn-link" onClick={() => navigate(-1)}>← Back</button>

      <div className="two-col">
        <div className="card">
          <div className="card-head">
            <h2>{b.serviceName}</h2>
            <StatusBadge status={b.status} />
          </div>
          <p className="tag">{b.categoryName}</p>

          <dl className="summary">
            <dt>Booking #</dt><dd>{b.id}</dd>
            <dt>Customer</dt><dd>{b.customerName}</dd>
            <dt>Electrician</dt><dd>{b.electricianName || 'Not assigned yet'}</dd>
            <dt>When</dt><dd title={exactDate(b.bookingDate)}>{friendlyDate(b.bookingDate)}</dd>
            {b.preferredTime && (<><dt>Preferred time</dt><dd>{b.preferredTime}</dd></>)}
            <dt>Address</dt><dd>{b.addressLine}, {b.city} — {b.pincode}</dd>
            {b.contactPhone && (<><dt>Phone</dt><dd>{b.contactPhone}</dd></>)}
            {b.contactEmail && (<><dt>Email</dt><dd>{b.contactEmail}</dd></>)}
            {b.paymentMethod && (
              <><dt>Payment</dt>
                <dd>{b.paymentMethod === 'PAY_AFTER_SERVICE' ? 'Pay after service' : b.paymentMethod}</dd></>
            )}
            {b.totalAmount != null && (<><dt>Amount</dt><dd className="price">{money(b.totalAmount)}</dd></>)}
            {b.problemDescription && (<><dt>Problem</dt><dd>{b.problemDescription}</dd></>)}
          </dl>

          {b.problemPhoto && (
            <a href={(import.meta.env.VITE_API_URL || 'http://localhost:8080') + b.problemPhoto}
               target="_blank" rel="noreferrer">
              <img
                className="photo-full"
                src={(import.meta.env.VITE_API_URL || 'http://localhost:8080') + b.problemPhoto}
                alt="Problem"
              />
            </a>
          )}

          {canCancel && (
            <button className="btn btn-secondary" disabled={cancelling} onClick={cancelBooking}>
              {cancelling ? 'Cancelling…' : 'Cancel booking'}
            </button>
          )}
        </div>

        <div className="card">
          <h3>Status timeline</h3>
          {b.history.length === 0 ? (
            <p className="muted">No history recorded.</p>
          ) : (
            <div className="timeline">
              {b.history.map((h, i) => (
                <div key={i} className="timeline-item">
                  <div className={`timeline-dot dot-${h.status}`} />
                  <div>
                    <div className="timeline-status">
                      <StatusBadge status={h.status} />
                    </div>
                    <div className="muted small">
                      <span title={exactDate(h.changedAt)}>{friendlyDate(h.changedAt)}</span> · by {h.changedByName}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
