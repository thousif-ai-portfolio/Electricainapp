import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';

export default function ElectricianProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ experienceYears: '', about: '', profileImage: '' });
  const [services, setServices] = useState([]);       // full catalog
  const [serviceForm, setServiceForm] = useState({ serviceId: '', price: '' });

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [addingService, setAddingService] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/api/electricians/me'), api.get('/api/services')])
      .then(([me, svc]) => {
        setProfile(me.data);
        setForm({
          experienceYears: me.data.experienceYears ?? '',
          about: me.data.about ?? '',
          profileImage: me.data.profileImage ?? '',
        });
        setServices(svc.data);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  function updateProfile(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function saveProfile(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSavingProfile(true);
    try {
      const payload = {
        experienceYears: form.experienceYears === '' ? null : Number(form.experienceYears),
        about: form.about,
        profileImage: form.profileImage,
      };
      const { data } = await api.put('/api/electricians/me', payload);
      setProfile(data);
      setNotice('Profile saved.');
    } catch (err) {
      setError(errorMessage(err, 'Could not save profile.'));
    } finally {
      setSavingProfile(false);
    }
  }

  async function addService(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setAddingService(true);
    try {
      await api.post('/api/electricians/me/services', {
        serviceId: Number(serviceForm.serviceId),
        price: Number(serviceForm.price),
      });
      setServiceForm({ serviceId: '', price: '' });
      setNotice('Service added to your offerings.');
    } catch (err) {
      setError(errorMessage(err, 'Could not add service.'));
    } finally {
      setAddingService(false);
    }
  }

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <div className="two-col">
      <div className="card form-card">
        <h2>My profile</h2>
        {profile && (
          <p className={profile.isApproved ? 'badge badge-COMPLETED' : 'badge badge-PENDING'}>
            {profile.isApproved ? 'Approved' : 'Pending admin approval'}
          </p>
        )}
        {!profile?.isApproved && (
          <p className="notice">
            Your account is awaiting admin approval. You can set up your profile now.
          </p>
        )}

        <form onSubmit={saveProfile}>
          <label>Years of experience
            <input
              type="number"
              name="experienceYears"
              min="0"
              value={form.experienceYears}
              onChange={updateProfile}
            />
          </label>
          <label>About
            <textarea name="about" rows={4} value={form.about} onChange={updateProfile} />
          </label>
          <label>Profile image URL
            <input name="profileImage" value={form.profileImage} onChange={updateProfile} />
          </label>
          <button className="btn" type="submit" disabled={savingProfile}>
            {savingProfile ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </div>

      <div className="card form-card">
        <h3>Add a service you offer</h3>
        <p className="muted">Set your own price for a service from the catalog.</p>
        <form onSubmit={addService}>
          <label>Service
            <select
              value={serviceForm.serviceId}
              onChange={(e) => setServiceForm({ ...serviceForm, serviceId: e.target.value })}
              required
            >
              <option value="">Select a service…</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.serviceName} (base ₹{s.basePrice})
                </option>
              ))}
            </select>
          </label>
          <label>Your price (₹)
            <input
              type="number"
              min="1"
              step="0.01"
              value={serviceForm.price}
              onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
              required
            />
          </label>
          <button className="btn" type="submit" disabled={addingService}>
            {addingService ? 'Adding…' : 'Add service'}
          </button>
        </form>
      </div>

      {(error || notice) && (
        <div className="full-width">
          {error && <p className="error">{error}</p>}
          {notice && <p className="success">{notice}</p>}
        </div>
      )}
    </div>
  );
}
