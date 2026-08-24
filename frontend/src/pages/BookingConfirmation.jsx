import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { Skeleton } from '../components/Skeleton.jsx';
import { exactDate, friendlyDate, money } from '../utils/format.js';

// Shown straight after a booking is created. Closes the loop: what was booked,
// what it costs, and what happens next — instead of dropping the customer into
// a list and hoping they spot their new row.
export default function BookingConfirmation() {
  const { id } = useParams();
  const [b, setB] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/api/bookings/${id}`)
      .then((res) => setB(res.data))
      .catch((err) => setError(errorMessage(err, 'Could not load your booking.')));
  }, [id]);

  if (error) {
    return (
      <div className="card">
        <p className="error">{error}</p>
        <Link className="btn" to="/my-bookings">Go to my bookings</Link>
      </div>
    );
  }

  return (
    <div className="confirmation">
      <div className="card confirm-card">
        <div className="confirm-tick" aria-hidden="true">✓</div>
        <h2>Booking confirmed</h2>

        {!b ? (
          <>
            <Skeleton width="60%" height="1rem" />
            <Skeleton width="45%" height="1rem" style={{ marginTop: '0.5rem' }} />
          </>
        ) : (
          <>
            <p className="muted">
              Booking <strong>#{b.id}</strong> — we've let
              {b.electricianName ? ` ${b.electricianName}` : ' nearby electricians'} know.
            </p>

            <dl className="summary">
              <dt>Service</dt><dd>{b.serviceName}</dd>
              <dt>When</dt>
              <dd title={exactDate(b.bookingDate)}>{friendlyDate(b.bookingDate)}</dd>
              <dt>Where</dt><dd>{b.addressLine}, {b.city} — {b.pincode}</dd>
              {b.totalAmount != null && (
                <><dt>Amount</dt><dd className="price">{money(b.totalAmount)}</dd></>
              )}
            </dl>

            <div className="next-steps">
              <h3>What happens next</h3>
              <ol className="steps-list">
                <li>
                  <strong>The electrician reviews your request.</strong>
                  <span className="muted"> You'll get a notification when they accept.</span>
                </li>
                <li>
                  <strong>They arrive and do the job.</strong>
                  <span className="muted"> Track the status any time from My bookings.</span>
                </li>
                <li>
                  <strong>You pay once it's completed</strong>
                  <span className="muted"> — then leave a review to help other customers.</span>
                </li>
              </ol>
            </div>

            <div className="actions">
              <Link className="btn" to={`/bookings/${b.id}`}>View this booking</Link>
              <Link className="btn btn-secondary" to="/my-bookings">All my bookings</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
