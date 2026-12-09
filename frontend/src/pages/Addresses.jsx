import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import { SkeletonList } from '../components/Skeleton.jsx';
import { useToast } from '../components/ToastContext.jsx';

const EMPTY = {
  title: '',
  addressLine1: '',
  addressLine2: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

export default function Addresses() {
  const toast = useToast();
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    api.get('/api/addresses')
      .then((res) => setAddresses(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function update(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/api/addresses', form);
      setForm(EMPTY);
      toast.success('Address saved ✓');
      load();
    } catch (err) {
      setError(errorMessage(err, 'Could not save address.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="two-col">
      <div>
        <h2>My addresses</h2>
        {error && <p className="error">{error}</p>}
        {loading ? (
          <SkeletonList count={2} />
        ) : addresses.length === 0 ? (
          <p className="muted">No saved addresses yet.</p>
        ) : (
          <div className="grid">
            {addresses.map((a) => (
              <div key={a.id} className="card">
                <h3>
                  {a.title || 'Address'}{' '}
                  {a.isDefault && <span className="tag">Default</span>}
                </h3>
                <p>{a.addressLine1}</p>
                {a.addressLine2 && <p>{a.addressLine2}</p>}
                {a.landmark && <p className="muted">Near {a.landmark}</p>}
                <p>{a.city}, {a.state} — {a.pincode}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card form-card">
        <h3>Add a new address</h3>
        <form onSubmit={handleSubmit}>
          <label>Title (e.g. Home, Office)
            <input name="title" value={form.title} onChange={update} />
          </label>
          <label>Address line 1 *
            <input name="addressLine1" value={form.addressLine1} onChange={update} required />
          </label>
          <label>Address line 2
            <input name="addressLine2" value={form.addressLine2} onChange={update} />
          </label>
          <label>Landmark
            <input name="landmark" value={form.landmark} onChange={update} />
          </label>
          <label>City *
            <input name="city" value={form.city} onChange={update} required />
          </label>
          <label>State *
            <input name="state" value={form.state} onChange={update} required />
          </label>
          <label>Pincode *
            <input name="pincode" value={form.pincode} onChange={update} required />
          </label>
          <label className="checkbox">
            <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={update} />
            Set as default
          </label>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save address'}
          </button>
        </form>
      </div>
    </div>
  );
}
