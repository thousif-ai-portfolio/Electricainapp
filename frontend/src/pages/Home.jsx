import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon, { categoryIcon } from '../components/Icon.jsx';
import { money } from '../utils/format.js';

const HOW_IT_WORKS = [
  {
    icon: 'search',
    title: 'Pick a service',
    text: 'Browse the catalog and see upfront prices — no surprise quotes after the job.',
  },
  {
    icon: 'user',
    title: 'Choose your electrician',
    text: 'Compare ratings, experience and prices, then pick exactly who you want.',
  },
  {
    icon: 'calendar',
    title: 'Book a time',
    text: 'Choose a slot inside their working hours and attach a photo of the problem.',
  },
  {
    icon: 'card',
    title: 'Pay and review',
    text: 'Pay only once the job is done, then rate the work for the next customer.',
  },
];

const TRUST_POINTS = [
  'Upfront pricing',
  'Admin-verified electricians',
  'Pay after the job is done',
];

export default function Home() {
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    // Best-effort: the hero still works if these fail, so failures stay quiet.
    api.get('/api/service-categories')
      .then((res) => setCategories(res.data.slice(0, 6)))
      .catch(() => setCategories([]));
    api.get('/api/services')
      .then((res) => setPopular(res.data.slice(0, 6)))
      .catch(() => setPopular([]));
  }, []);

  // The hero search hands off to the services page, which owns the filtering.
  function search(e) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/services?q=${encodeURIComponent(q)}` : '/services');
  }

  const isCustomer = isLoggedIn && user.role === 'CUSTOMER';

  return (
    <div>
      <section className="hero hero-photo">
        <span className="hero-eyebrow">
          <Icon name="bolt" />
          Verified electricians, upfront prices
        </span>

        <h1>
          Electrical work, <span className="accent">done properly</span>
        </h1>
        <p className="hero-sub">
          Book a verified electrician for repairs, installation, wiring or an emergency
          callout — and track the job from request to receipt.
        </p>

        {(!isLoggedIn || isCustomer) && (
          <form className="hero-search" onSubmit={search} role="search">
            <span className="hero-search-field">
              <Icon name="search" size={18} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What needs fixing? e.g. fan, geyser, wiring"
                aria-label="Search services"
              />
            </span>
            <button className="btn" type="submit">Find a service</button>
          </form>
        )}

        {isLoggedIn && user.role === 'ELECTRICIAN' && (
          <div className="hero-actions">
            <Link className="btn" to="/electrician">Go to dashboard</Link>
            <Link className="btn btn-secondary" to="/electrician/profile">Edit profile</Link>
          </div>
        )}

        {isLoggedIn && user.role === 'ADMIN' && (
          <div className="hero-actions">
            <Link className="btn" to="/admin">Admin dashboard</Link>
          </div>
        )}

        <div className="trust-strip">
          {TRUST_POINTS.map((point) => (
            <span key={point} className="trust-point">
              <Icon name="shield" />
              {point}
            </span>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section>
          <div className="section-head">
            <div>
              <h2>What do you need?</h2>
              <p className="muted">Pick a category to see every service and its price.</p>
            </div>
          </div>
          <div className="category-grid">
            {categories.map((c) => (
              <button
                key={c.id}
                className="category-tile"
                onClick={() => navigate(`/services?categoryId=${c.id}`)}
              >
                <span className="category-tile-icon">
                  <Icon name={categoryIcon(c.categoryName)} />
                </span>
                <span className="category-name">{c.categoryName}</span>
                {c.description && <span className="muted small">{c.description}</span>}
              </button>
            ))}
          </div>
        </section>
      )}

      {popular.length > 0 && (
        <section>
          <div className="section-head">
            <div>
              <h2>Popular services</h2>
              <p className="muted">
                Fixed starting prices — the electrician you pick sets their own.
              </p>
            </div>
            <Link className="section-link" to="/services">
              See all services <Icon name="arrowRight" size={16} />
            </Link>
          </div>

          <div className="grid">
            {popular.map((s) => (
              <div key={s.id} className="card card-interactive service-card">
                <div className="service-card-head">
                  <span className="service-card-icon">
                    <Icon name={categoryIcon(s.categoryName)} />
                  </span>
                  <div>
                    <h3>{s.serviceName}</h3>
                    <span className="tag">{s.categoryName}</span>
                  </div>
                </div>

                {s.description && <p className="service-card-desc">{s.description}</p>}

                <div className="service-card-foot">
                  <span className="price-from">
                    <span className="price-from-label">From</span>
                    <span className="price">{money(s.basePrice)}</span>
                  </span>
                  {s.durationMinutes != null && (
                    <span className="service-meta">
                      <Icon name="clock" size={14} />
                      {s.durationMinutes} min
                    </span>
                  )}
                </div>

                <Link className="btn btn-small" to={`/book/${s.id}`}>Book this</Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <div>
            <h2>How it works</h2>
            <p className="muted">Four steps from problem to paid.</p>
          </div>
        </div>
        <div className="steps-grid">
          {HOW_IT_WORKS.map((step, i) => (
            <div key={step.title} className="step-card">
              <span className="step-number" aria-hidden="true">{i + 1}</span>
              <span className="step-icon"><Icon name={step.icon} /></span>
              <h3>{step.title}</h3>
              <p className="muted small">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {!isLoggedIn && (
        <section className="cta-panel">
          <h2>Ready to get it fixed?</h2>
          <p>
            Create an account in under a minute — or sign up as an electrician and start
            taking jobs.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/register">Create an account</Link>
            <Link className="btn btn-secondary" to="/electricians">Browse electricians</Link>
          </div>
        </section>
      )}
    </div>
  );
}
