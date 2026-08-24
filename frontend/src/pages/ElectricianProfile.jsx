import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { useToast } from '../components/ToastContext.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import Icon from '../components/Icon.jsx';
import { imageUrl, shortTime } from '../utils/format.js';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const DAY_LABELS = { MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu',
  FRIDAY: 'Fri', SATURDAY: 'Sat', SUNDAY: 'Sun' };

const DEFAULT_WINDOW = { start: '09:00', end: '18:00' };

// An empty schedule for every day. Each day holds a LIST of windows, because the
// backend stores one row per window and an electrician can work split shifts
// (e.g. 09:00–12:00 and 14:00–18:00). Modelling one window per day would throw
// the second one away on save.
const emptyWeek = () => Object.fromEntries(DAYS.map((d) => [d, []]));

// The electrician's PUBLIC listing info + photo + weekly working hours.
export default function ElectricianProfile() {
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ experienceYears: '', about: '', profileImage: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const [week, setWeek] = useState(emptyWeek);
  const [savingHours, setSavingHours] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/api/electricians/me'), api.get('/api/electricians/me/availability')])
      .then(([me, avail]) => {
        setProfile(me.data);
        setForm({
          experienceYears: me.data.experienceYears ?? '',
          about: me.data.about ?? '',
          profileImage: me.data.profileImage ?? '',
        });
        const next = emptyWeek();
        avail.data.forEach((s) => {
          next[s.dayOfWeek].push({ start: shortTime(s.startTime), end: shortTime(s.endTime) });
        });
        setWeek(next);
      })
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [toast]);

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function uploadPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/api/files', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, profileImage: data.url }));
      toast.success('Photo uploaded ✓ — remember to save');
    } catch (err) {
      toast.error(errorMessage(err, 'Upload failed.'));
    } finally {
      setUploading(false);
    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        experienceYears: form.experienceYears === '' ? null : Number(form.experienceYears),
        about: form.about,
        profileImage: form.profileImage,
      };
      const { data } = await api.put('/api/electricians/me', payload);
      setProfile(data);
      toast.success('Profile saved ✓');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save profile.'));
    } finally {
      setSaving(false);
    }
  }

  // ---------- Working hours ----------

  function addWindow(day) {
    setWeek((w) => ({ ...w, [day]: [...w[day], { ...DEFAULT_WINDOW }] }));
  }

  function removeWindow(day, index) {
    setWeek((w) => ({ ...w, [day]: w[day].filter((_, i) => i !== index) }));
  }

  function setWindow(day, index, changes) {
    setWeek((w) => ({
      ...w,
      [day]: w[day].map((slot, i) => (i === index ? { ...slot, ...changes } : slot)),
    }));
  }

  async function saveHours() {
    // Validate before sending so the user sees which row is wrong.
    for (const day of DAYS) {
      for (const slot of week[day]) {
        if (slot.end <= slot.start) {
          toast.error(`${DAY_LABELS[day]}: end time must be after start time`);
          return;
        }
      }
    }

    setSavingHours(true);
    try {
      const slots = DAYS.flatMap((d) =>
        week[d].map((slot) => ({ dayOfWeek: d, startTime: slot.start, endTime: slot.end })));
      await api.put('/api/electricians/me/availability', { slots });
      toast.success(slots.length === 0
        ? 'Hours cleared — you are shown as always available'
        : 'Working hours saved ✓');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save hours.'));
    } finally {
      setSavingHours(false);
    }
  }

  if (loading) {
    return (
      <div className="two-col">
        <div className="card form-card">
          <Skeleton width="50%" height="1.4rem" />
          <Skeleton width="72px" height="72px" radius="50%" style={{ marginTop: '1rem' }} />
          <Skeleton width="100%" height="2.2rem" style={{ marginTop: '1rem' }} />
          <Skeleton width="100%" height="5rem" style={{ marginTop: '0.75rem' }} />
        </div>
        <div className="card form-card">
          <Skeleton width="40%" height="1.2rem" />
          <Skeleton width="100%" height="8rem" style={{ marginTop: '1rem' }} />
        </div>
      </div>
    );
  }

  const photoUrl = imageUrl(form.profileImage);
  const totalWindows = DAYS.reduce((n, d) => n + week[d].length, 0);

  return (
    <div className="two-col">
      <div className="card form-card">
        <h2>My public profile</h2>
        {profile && (
          <p className={profile.isApproved ? 'badge badge-COMPLETED' : 'badge badge-PENDING'}>
            {profile.isApproved ? 'Approved' : 'Pending admin approval'}
          </p>
        )}

        <form onSubmit={saveProfile}>
          <div className="avatar-row">
            {photoUrl
              ? <img className="avatar avatar-lg" src={photoUrl} alt="Profile" />
              : <div className="avatar avatar-lg avatar-placeholder"><Icon name="user" /></div>}
            <label className="btn btn-small btn-secondary upload-btn">
              {uploading ? 'Uploading…' : 'Upload photo'}
              <input type="file" accept="image/*" hidden onChange={uploadPhoto} disabled={uploading} />
            </label>
          </div>

          <label>Years of experience
            <input type="number" name="experienceYears" min="0"
                   value={form.experienceYears} onChange={update} />
          </label>
          <label>About
            <textarea name="about" rows={4} value={form.about} onChange={update} />
          </label>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </form>

        <p className="muted">
          Your services live in <Link to="/electrician/services">My Services</Link>.
        </p>
      </div>

      <div className="card form-card">
        <h3>Working hours</h3>
        <p className="muted small">
          Customers can only book you inside these windows. Add more than one window
          on a day for a split shift. Leave every day empty to be shown as always
          available.
        </p>

        <div className="hours-grid">
          {DAYS.map((d) => (
            <div key={d} className="hours-day-block">
              <div className="hours-day-head">
                <span className="hours-day">{DAY_LABELS[d]}</span>
                <button type="button" className="btn-link" onClick={() => addWindow(d)}>
                  + Add hours
                </button>
              </div>

              {week[d].length === 0 ? (
                <p className="muted small hours-off">Not working</p>
              ) : (
                week[d].map((slot, i) => (
                  <div key={i} className="hours-row">
                    <input type="time" value={slot.start}
                           aria-label={`${DAY_LABELS[d]} start time`}
                           onChange={(e) => setWindow(d, i, { start: e.target.value })} />
                    <span className="muted">to</span>
                    <input type="time" value={slot.end}
                           aria-label={`${DAY_LABELS[d]} end time`}
                           onChange={(e) => setWindow(d, i, { end: e.target.value })} />
                    <button type="button" className="btn-link danger"
                            aria-label={`Remove ${DAY_LABELS[d]} window`}
                            onClick={() => removeWindow(d, i)}>
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>

        <button className="btn" disabled={savingHours} onClick={saveHours}>
          {savingHours ? 'Saving…' : 'Save working hours'}
        </button>
        {totalWindows === 0 && (
          <p className="muted small">
            No hours set — customers can book you at any time.
          </p>
        )}
      </div>
    </div>
  );
}
