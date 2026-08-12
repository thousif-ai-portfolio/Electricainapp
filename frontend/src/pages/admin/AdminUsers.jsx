import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState(''); // '' = all
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    const url = roleFilter ? `/api/admin/users?role=${roleFilter}` : '/api/admin/users';
    api.get(url)
      .then((res) => setUsers(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [roleFilter]);

  async function setActive(id, active) {
    setBusyId(id);
    setError('');
    try {
      await api.patch(`/api/admin/users/${id}/status`, { active });
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not update user.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="filter-row">
        <label>Filter by role
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All</option>
            <option value="CUSTOMER">Customers</option>
            <option value="ELECTRICIAN">Electricians</option>
            <option value="ADMIN">Admins</option>
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.phone}</td>
                <td>{u.role}</td>
                <td>
                  <span className={u.isActive ? 'badge badge-COMPLETED' : 'badge badge-CANCELLED'}>
                    {u.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td>
                  {u.role === 'ADMIN' ? (
                    <span className="muted small">—</span>
                  ) : u.isActive ? (
                    <button className="btn btn-small btn-secondary" disabled={busyId === u.id}
                            onClick={() => setActive(u.id, false)}>
                      Disable
                    </button>
                  ) : (
                    <button className="btn btn-small" disabled={busyId === u.id}
                            onClick={() => setActive(u.id, true)}>
                      Enable
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
