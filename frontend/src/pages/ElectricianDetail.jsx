import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import StarRating from '../components/StarRating.jsx';
import Icon from '../components/Icon.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { exactDate, friendlyDate, imageUrl, money, shortTime } from '../utils/format.js';

const DAY_ORDER = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

// Star-by-star histogram, so "4.2" comes with the shape behind it.
function RatingBreakdown({ breakdown, total }) {
  if (!total) return <p className="muted">No reviews yet.</p>;
  return (
    <div className="breakdown">
      {[5, 4, 3, 2, 1].map((star) => {
        const count = breakdown[String(star)] || 0;
        const pct = total > 0 ? (count / total) * 100 : 0;
        return (
          <div key={star} className="breakdown-row">
            <span className="breakdown-label">{star}★</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="breakdown-count">{count}</span>
          </div>
        );
      })}
    </div>
  );
}

function WeeklyHours({ availability }) {
  if (availability.length === 0) {
    return <p className="muted">No set hours — available any time.</p>;
  }
  // Group slots by day so an electrician with two windows shows both.
  const byDay = {};
  availability.forEach((s) => {
    (byDay[s.dayOfWeek] = byDay[s.dayOfWeek] || []).push(s);
  });
  return (
    <ul className="hours-list">
      {DAY_ORDER.filter((d) => byDay[d]).map((d) => (
        <li key={d}>
          <span className="hours-list-day">{d.charAt(0) + d.slice(1, 3).toLowerCase()}</span>
          <span>
            {byDay[d].map((s) => `${shortTime(s.startTime)}–${shortTime(s.endTime)}`).join(', ')}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function ElectricianDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setData(null);
    api.get(`/api/electricians/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, 'Could not load this electrician.')));
  }, [id]);

  if (error) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link className="btn btn-secondary" to="/electricians">Back to electricians</Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card">
        <div className="avatar-row">
          <Skeleton width="72px" height="72px" radius="50%" />
          <div style={{ flex: 1 }}>
            <Skeleton width="40%" height="1.4rem" />
            <Skeleton width="25%" height="0.85rem" style={{ marginTop: '0.5rem' }} />
          </div>
        </div>
        <Skeleton width="100%" height="0.9rem" style={{ marginTop: '1rem' }} />
        <Skeleton width="80%" height="0.9rem" style={{ marginTop: '0.5rem' }} />
      </div>
    );
  }

  const { profile, services, availability, reviews, ratingBreakdown, completedJobs } = data;
  const photo = imageUrl(profile.profileImage);
  const canBook = !isLoggedIn || user.role === 'CUSTOMER';

  return (
    <div>
      <button className="btn-link" onClick={() => navigate(-1)}>← Back</button>

      <div className="card profile-header">
        <div className="avatar-row">
          {photo
            ? <img className="avatar avatar-lg" src={photo} alt={profile.name} />
            : <div className="avatar avatar-lg avatar-placeholder"><Icon name="user" /></div>}
          <div>
            <h2 className="profile-name">{profile.name}</h2>
            <div className="rating-row">
              <StarRating value={profile.averageRating || 0} />
              <span className="muted">
                {profile.reviewCount > 0
                  ? `${profile.averageRating.toFixed(1)} · ${profile.reviewCount} review${profile.reviewCount > 1 ? 's' : ''}`
                  : 'No ratings yet'}
              </span>
            </div>
          </div>
        </div>

        <div className="trust-row">
          {profile.experienceYears != null && (
            <div className="trust-item">
              <strong>{profile.experienceYears}</strong>
              <span className="muted">yrs experience</span>
            </div>
          )}
          <div className="trust-item">
            <strong>{completedJobs}</strong>
            <span className="muted">jobs completed</span>
          </div>
          <div className="trust-item">
            <strong>{services.length}</strong>
            <span className="muted">services offered</span>
          </div>
        </div>

        {profile.about && <p className="profile-about">{profile.about}</p>}
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Services &amp; prices</h3>
          {services.length === 0 ? (
            <p className="muted">This electrician hasn't listed any services yet.</p>
          ) : (
            <ul className="price-list">
              {services.map((s) => (
                <li key={s.id} className="price-list-item">
                  <div>
                    <strong>{s.serviceName}</strong>
                    <div className="muted small">{s.categoryName}</div>
                  </div>
                  <div className="price-list-right">
                    <span className="price">{money(s.price)}</span>
                    {canBook && (
                      <button
                        className="btn btn-small"
                        onClick={() => navigate(`/book/${s.serviceId}?electricianId=${profile.id}`)}
                      >
                        Book
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h3>Working hours</h3>
          <WeeklyHours availability={availability} />

          <h3 className="section-title">Ratings</h3>
          <RatingBreakdown breakdown={ratingBreakdown} total={profile.reviewCount} />
        </div>
      </div>

      <h3 className="section-title">Reviews</h3>
      {reviews.length === 0 ? (
        <p className="muted">No reviews yet — be the first to book and review.</p>
      ) : (
        <div className="review-list">
          {reviews.map((r) => (
            <div key={r.id} className="card review-item">
              <div className="review-head">
                <strong>{r.customerName}</strong>
                <StarRating value={r.rating} />
              </div>
              {r.comment && <p>{r.comment}</p>}
              <p className="muted small" title={exactDate(r.createdAt)}>
                {friendlyDate(r.createdAt)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
