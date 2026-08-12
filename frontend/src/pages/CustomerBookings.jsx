import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import StarRating from '../components/StarRating.jsx';

// Small colored label for a booking status.
function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status.replace('_', ' ')}</span>;
}

// Inline "Pay now" form shown for COMPLETED bookings that aren't paid yet.
// NOTE: the backend keeps a booking at COMPLETED even after payment (there is no
// PAID status), and BookingResponse doesn't say whether a payment exists, so the
// parent tracks "paid this session" locally and hides this form once done.
function PayForm({ booking, onPaid }) {
  // Pre-select the method the customer chose while booking.
  const initialMethod =
    booking.paymentMethod === 'PAY_AFTER_SERVICE' ? 'CASH' : booking.paymentMethod || 'CARD';
  const [method, setMethod] = useState(initialMethod);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pay() {
    setBusy(true);
    setError('');
    try {
      // The transaction id is generated server-side by the payment gateway.
      await api.post('/api/payments', {
        bookingId: booking.id,
        paymentMethod: method,
      });
      onPaid();
    } catch (err) {
      setError(errorMessage(err, 'Payment failed.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-action">
      <select value={method} onChange={(e) => setMethod(e.target.value)}>
        <option value="CARD">Card</option>
        <option value="UPI">UPI</option>
        <option value="CASH">Cash</option>
      </select>
      <button className="btn btn-small" onClick={pay} disabled={busy}>
        {busy ? 'Paying…' : `Pay ₹${booking.totalAmount ?? ''}`}
      </button>
      {error && <p className="error small">{error}</p>}
    </div>
  );
}

// Inline review form. The backend allows reviewing any COMPLETED booking.
function ReviewForm({ booking, onReviewed }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await api.post('/api/reviews', { bookingId: booking.id, rating, comment });
      onReviewed();
    } catch (err) {
      setError(errorMessage(err, 'Could not submit review.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-action column">
      <StarRating value={rating} onChange={setRating} />
      <textarea
        rows={2}
        placeholder="How was the service? (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <button className="btn btn-small" onClick={submit} disabled={busy}>
        {busy ? 'Submitting…' : 'Submit review'}
      </button>
      {error && <p className="error small">{error}</p>}
    </div>
  );
}

export default function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  // Track what the user has done this session (backend gives us no flags for it).
  const [paidIds, setPaidIds] = useState(() => new Set());
  const [reviewedIds, setReviewedIds] = useState(() => new Set());

  function load() {
    setLoading(true);
    api.get('/api/bookings/customer/me')
      .then((res) => setBookings(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function markPaid(id) {
    setPaidIds((prev) => new Set(prev).add(id));
  }
  function markReviewed(id) {
    setReviewedIds((prev) => new Set(prev).add(id));
  }

  return (
    <div>
      <h2>My bookings</h2>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : bookings.length === 0 ? (
        <p className="muted">You haven't booked anything yet.</p>
      ) : (
        <div className="grid">
          {bookings.map((b) => {
            const isPaid = paidIds.has(b.id);
            const isReviewed = reviewedIds.has(b.id);
            return (
              <div key={b.id} className="card">
                <div className="card-head">
                  <h3>{b.serviceName}</h3>
                  <StatusBadge status={b.status} />
                </div>
                <p className="muted">
                  {b.electricianName ? `Electrician: ${b.electricianName}` : 'Awaiting an electrician'}
                </p>
                <p>{new Date(b.bookingDate).toLocaleString()}</p>
                {b.problemDescription && <p>{b.problemDescription}</p>}
                <p className="muted">{b.addressCity}</p>
                {b.paymentMethod && (
                  <p className="muted small">
                    Payment: {b.paymentMethod === 'PAY_AFTER_SERVICE' ? 'Pay after service' : b.paymentMethod}
                  </p>
                )}
                {b.totalAmount != null && <p className="price">₹{b.totalAmount}</p>}

                {b.status === 'COMPLETED' && (
                  <div className="actions">
                    {isPaid
                      ? <p className="muted small">✓ Payment recorded</p>
                      : <PayForm booking={b} onPaid={() => markPaid(b.id)} />}

                    {isReviewed
                      ? <p className="muted small">✓ Thanks for your review!</p>
                      : <ReviewForm booking={b} onReviewed={() => markReviewed(b.id)} />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
