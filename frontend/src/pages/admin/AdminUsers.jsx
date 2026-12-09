import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';
import { SkeletonTable } from '../../components/Skeleton.jsx';
import Pager from '../../components/Pager.jsx';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState(''); // '' = all
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    const params = new URLSearchParams({ page, size: 10 });
    if (roleFilter) params.set('role', roleFilter);
    api.get(`/api/admin/users?${params}`)
      .then((res) => {
        setUsers(res.data.content);
        setTotalPages(res.data.totalPages);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [roleFilter, page]);

  // Reset the page in the same event as the filter change so only ONE request
  // fires — two effects raced and the slower response could win.
  function changeRole(value) {
    setRoleFilter(value);
    setPage(0);
  }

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
          <select value={roleFilter} onChange={(e) => changeRole(e.target.value)}>
            <option value="">All</option>
            <option value="CUSTOMER">Customers</option>
            <option value="ELECTRICIAN">Electricians</option>
            <option value="ADMIN">Admins</option>
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <SkeletonTable rows={6} columns={5} />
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
      <Pager page={page} totalPages={totalPages} onPage={setPage} />
    </div>
  );
}
