import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import StarRating from '../components/StarRating.jsx';
import { useToast } from '../components/ToastContext.jsx';
import { SkeletonList } from '../components/Skeleton.jsx';
import Icon from '../components/Icon.jsx';
import { exactDate, friendlyDate, money, prettyStatus } from '../utils/format.js';

const ACTIVE = ['PENDING', 'ACCEPTED', 'IN_PROGRESS'];

const TABS = [
  { key: 'active', label: 'Active', match: (b) => ACTIVE.includes(b.status) },
  { key: 'completed', label: 'Completed', match: (b) => b.status === 'COMPLETED' },
  { key: 'cancelled', label: 'Cancelled', match: (b) => b.status === 'CANCELLED' },
];

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{prettyStatus(status)}</span>;
}

// Payment form. The booking now carries its real payment state from the server,
// so this only renders when the booking genuinely has no successful payment —
// it no longer disappears-then-reappears across a page refresh.
function PayForm({ booking, onPaid }) {
  const toast = useToast();
  // Pre-select the method the customer chose while booking.
  const initialMethod =
    booking.paymentMethod === 'PAY_AFTER_SERVICE' ? 'CASH' : booking.paymentMethod || 'CARD';
  const [method, setMethod] = useState(initialMethod);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pay(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/api/payments', {
        bookingId: booking.id,
        paymentMethod: method,
      });
      toast.success('Payment successful ✓');
      onPaid();
    } catch (err) {
      setError(errorMessage(err, 'Payment failed.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={pay}>
      <label>Pay with
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="CARD">Card</option>
          <option value="UPI">UPI</option>
          <option value="CASH">Cash</option>
        </select>
      </label>
      <button className="btn btn-small" type="submit" disabled={busy}>
        {busy ? 'Paying…' : `Pay ${money(booking.totalAmount)}`}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

// Inline review form. The backend allows reviewing any COMPLETED booking.
function ReviewForm({ booking, onReviewed }) {
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/api/reviews', { bookingId: booking.id, rating, comment });
      toast.success('Thanks for your review ✓');
      onReviewed();
    } catch (err) {
      setError(errorMessage(err, 'Could not submit review.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={submit}>
      <StarRating value={rating} onChange={setRating} />
      <input
        placeholder="How did it go? (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <button className="btn btn-small" type="submit" disabled={busy}>
        {busy ? 'Sending…' : 'Submit review'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

export default function CustomerBookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [tab, setTab] = useState('active');
  // Reviews still have no flag on the booking, so this one stays session-local.
  const [reviewedIds, setReviewedIds] = useState(() => new Set());

  function load() {
    setLoading(true);
    setError('');
    api.get('/api/bookings/customer/me')
      .then((res) => setBookings(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function markReviewed(id) {
    setReviewedIds((prev) => new Set(prev).add(id));
  }

  async function cancelBooking(id) {
    if (!window.confirm('Cancel this booking?')) return;
    setCancellingId(id);
    try {
      await api.patch(`/api/bookings/${id}/cancel`);
      toast.success('Booking cancelled');
      load();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not cancel.'));
    } finally {
      setCancellingId(null);
    }
  }

  const counts = useMemo(() => {
    const result = {};
    TABS.forEach((t) => { result[t.key] = bookings.filter(t.match).length; });
    return result;
  }, [bookings]);

  const visible = useMemo(() => {
    const active = TABS.find((t) => t.key === tab);
    return active ? bookings.filter(active.match) : bookings;
  }, [bookings, tab]);

  const emptyText = {
    active: 'You have no active bookings. Ready to get something fixed?',
    completed: 'Completed jobs will show up here.',
    cancelled: 'No cancelled bookings — good sign.',
  };

  return (
    <div>
      <h2>My bookings</h2>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? 'tab-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            {counts[t.key] > 0 && <span className="tab-count">{counts[t.key]}</span>}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <SkeletonList count={3} />
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="inbox" /></span>
          <h3>Nothing here yet</h3>
          <p className="muted">{emptyText[tab]}</p>
          {tab === 'active' && <Link className="btn" to="/services">Browse services</Link>}
        </div>
      ) : (
        <div className="booking-list">
          {visible.map((b) => {
            const isPaid = b.paymentStatus === 'SUCCESS';
            const isRefunded = b.paymentStatus === 'REFUNDED';
            const canCancel = ['PENDING', 'ACCEPTED'].includes(b.status);

            return (
              <div key={b.id} className="card booking-card">
                <div className="card-head">
                  <h3>{b.serviceName}</h3>
                  <StatusBadge status={b.status} />
                </div>

                <p className="muted" title={exactDate(b.bookingDate)}>
                  {friendlyDate(b.bookingDate)}
                  {b.addressCity && ` · ${b.addressCity}`}
                </p>

                <p>
                  {b.electricianName
                    ? <>Electrician: <strong>{b.electricianName}</strong></>
                    : <span className="muted">Waiting for an electrician to accept</span>}
                </p>

                {b.totalAmount != null && (
                  <p className="price">
                    {money(b.totalAmount)}
                    {isPaid && <span className="badge badge-COMPLETED paid-badge">Paid ✓</span>}
                    {isRefunded && <span className="badge badge-CANCELLED paid-badge">Refunded</span>}
                  </p>
                )}

                {b.status === 'COMPLETED' && (
                  <div className="booking-actions-block">
                    {!isPaid && !isRefunded && <PayForm booking={b} onPaid={load} />}
                    {isPaid && !reviewedIds.has(b.id) && (
                      <ReviewForm booking={b} onReviewed={() => markReviewed(b.id)} />
                    )}
                    {isPaid && reviewedIds.has(b.id) && (
                      <p className="success">Thanks for reviewing this job ✓</p>
                    )}
                  </div>
                )}

                <div className="actions">
                  <Link className="btn-link" to={`/bookings/${b.id}`}>View details</Link>
                  {canCancel && (
                    <button
                      className="btn-link danger"
                      disabled={cancellingId === b.id}
                      onClick={() => cancelBooking(b.id)}
                    >
                      {cancellingId === b.id ? 'Cancelling…' : 'Cancel booking'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
