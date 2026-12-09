import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import { useToast } from '../components/ToastContext.jsx';
import { SkeletonTable } from '../components/Skeleton.jsx';
import { money } from '../utils/format.js';

// Electrician's own service list: everything they offer, with their price vs
// the catalog base price. Add, edit price inline, or remove.
export default function MyServices() {
  const toast = useToast();

  const [mine, setMine] = useState([]);          // services I offer
  const [catalog, setCatalog] = useState([]);    // full catalog for the add form
  const [loading, setLoading] = useState(true);

  const [addForm, setAddForm] = useState({ serviceId: '', price: '' });
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState(null); // row being edited
  const [editPrice, setEditPrice] = useState('');
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    Promise.all([api.get('/api/electricians/me/services'), api.get('/api/services')])
      .then(([my, all]) => {
        setMine(my.data);
        setCatalog(all.data);
      })
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }

  useEffect(load, []);

  // Services not yet offered — what's left to add.
  const available = catalog.filter((s) => !mine.some((m) => m.serviceId === s.id));

  async function addService(e) {
    e.preventDefault();
    setAdding(true);
    try {
      await api.post('/api/electricians/me/services', {
        serviceId: Number(addForm.serviceId),
        price: Number(addForm.price),
      });
      setAddForm({ serviceId: '', price: '' });
      toast.success('Service added ✓');
      load();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not add service.'));
    } finally {
      setAdding(false);
    }
  }

  function startEdit(row) {
    setEditingId(row.id);
    setEditPrice(String(row.price));
  }

  async function saveEdit(row) {
    setBusyId(row.id);
    try {
      await api.put(`/api/electricians/me/services/${row.id}`, { price: Number(editPrice) });
      setEditingId(null);
      toast.success('Price updated ✓');
      load();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not update price.'));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(row) {
    setBusyId(row.id);
    try {
      await api.delete(`/api/electricians/me/services/${row.id}`);
      toast.success('Service removed ✓');
      load();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not remove service.'));
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <SkeletonTable rows={5} columns={5} />;

  return (
    <div>
      <h2>My services</h2>
      <p className="muted">The services you offer, with your own price. Customers see your price when they pick you.</p>

      {mine.length === 0 ? (
        <p className="muted">You haven't added any services yet — add your first one below.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Service</th><th>Category</th><th>Catalog price</th><th>Your price</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {mine.map((row) => (
              <tr key={row.id}>
                <td>{row.serviceName}</td>
                <td>{row.categoryName}</td>
                <td className="muted">{money(row.basePrice)}</td>
                <td>
                  {editingId === row.id ? (
                    <input
                      type="number" min="1" step="0.01"
                      className="input-inline"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      autoFocus
                    />
                  ) : (
                    <strong>{money(row.price)}</strong>
                  )}
                </td>
                <td>
                  {editingId === row.id ? (
                    <>
                      <button className="btn btn-small" disabled={busyId === row.id}
                              onClick={() => saveEdit(row)}>
                        Save
                      </button>{' '}
                      <button className="btn btn-small btn-secondary"
                              onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="btn-link" onClick={() => startEdit(row)}>Edit price</button>
                      {' · '}
                      <button className="btn-link danger" disabled={busyId === row.id}
                              onClick={() => remove(row)}>
                        Remove
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="card form-card">
        <h3>Add a service</h3>
        {available.length === 0 ? (
          <p className="muted">You already offer every service in the catalog.</p>
        ) : (
          <form onSubmit={addService}>
            <label>Service
              <select
                value={addForm.serviceId}
                onChange={(e) => setAddForm({ ...addForm, serviceId: e.target.value })}
                required
              >
                <option value="">Select a service…</option>
                {available.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.serviceName} (base {money(s.basePrice)})
                  </option>
                ))}
              </select>
            </label>
            <label>Your price (₹)
              <input
                type="number" min="1" step="0.01"
                value={addForm.price}
                onChange={(e) => setAddForm({ ...addForm, price: e.target.value })}
                required
              />
            </label>
            <button className="btn" type="submit" disabled={adding}>
              {adding ? 'Adding…' : 'Add service'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
