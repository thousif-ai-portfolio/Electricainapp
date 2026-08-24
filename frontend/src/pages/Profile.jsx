import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/ToastContext.jsx';
import { SkeletonList } from '../components/Skeleton.jsx';

// "My profile" for any logged-in user: edit name/phone, change password.
// (Electricians also have /electrician/profile for their public listing info.)
export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  // --- Account details form ---
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // --- Change password form ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/users/me')
      .then((res) => {
        setName(res.data.name || '');
        setPhone(res.data.phone || '');
        setEmail(res.data.email || '');
      })
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/api/users/me', { name, phone });
      updateUser({ name: data.name }); // refresh the navbar immediately
      toast.success('Profile saved ✓');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save profile.'));
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await api.post('/api/users/me/change-password', {
        currentPassword, newPassword, confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed ✓');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not change password.'));
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) return <SkeletonList count={2} />;

  return (
    <div className="two-col">
      <div className="card form-card">
        <h2>My profile</h2>
        <p className="muted">Signed in as {user.role.toLowerCase()}</p>
        <form onSubmit={saveProfile}>
          <label>Email
            <input value={email} disabled />
            <small className="muted">Email can't be changed — it's your login ID.</small>
          </label>
          <label>Full name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <button className="btn" type="submit" disabled={savingProfile}>
            {savingProfile ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>

      <div className="card form-card">
        <h3>Change password</h3>
        <form onSubmit={changePassword}>
          <label>Current password
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </label>
          <label>New password
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
            <small className="muted">At least 8 characters.</small>
          </label>
          <label>Confirm new password
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          <button className="btn" type="submit" disabled={savingPassword}>
            {savingPassword ? 'Changing…' : 'Change password'}
          </button>
        </form>
      </div>
    </div>
  );
}
