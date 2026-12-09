import { NavLink, Outlet } from 'react-router-dom';

// Shared shell for all /admin/* pages: a sub-navigation bar plus an <Outlet>
// where the active admin page renders (nested routes, see App.jsx).
const tabs = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/approvals', label: 'Approvals' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/catalog', label: 'Catalog' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/reviews', label: 'Reviews' },
];

export default function AdminLayout() {
  return (
    <div>
      <h2>Admin</h2>
      <div className="subnav">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) => (isActive ? 'subnav-link active' : 'subnav-link')}
          >
            {t.label}
          </NavLink>
        ))}
      </div>
      <Outlet />
    </div>
  );
}
