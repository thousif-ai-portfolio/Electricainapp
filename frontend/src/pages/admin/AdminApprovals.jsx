import { useEffect, useState } from 'react';
import api, { errorMessage } from '../../api/client.js';
import { SkeletonTable } from '../../components/Skeleton.jsx';

export default function AdminApprovals() {
  const [electricians, setElectricians] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    api.get('/api/admin/electricians')
      .then((res) => setElectricians(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function setApproval(id, approved) {
    setBusyId(id);
    setError('');
    try {
      await api.patch(`/api/admin/electricians/${id}/approval`, { approved });
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not update approval.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <SkeletonTable rows={6} columns={5} />
      ) : electricians.length === 0 ? (
        <p className="muted">No electricians registered yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Phone</th><th>Experience</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {electricians.map((e) => (
              <tr key={e.id}>
                <td>{e.name}</td>
                <td>{e.email}</td>
                <td>{e.phone}</td>
                <td>{e.experienceYears != null ? `${e.experienceYears} yrs` : '—'}</td>
                <td>
                  <span className={e.isApproved ? 'badge badge-COMPLETED' : 'badge badge-PENDING'}>
                    {e.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </td>
                <td>
                  {e.isApproved ? (
                    <button className="btn btn-small btn-secondary" disabled={busyId === e.id}
                            onClick={() => setApproval(e.id, false)}>
                      Revoke
                    </button>
                  ) : (
                    <button className="btn btn-small" disabled={busyId === e.id}
                            onClick={() => setApproval(e.id, true)}>
                      Approve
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
