import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';

// Forgot-password flow, 3 steps:
//   1. enter email            -> POST /api/auth/forgot-password (sends OTP)
//   2. enter the 6-digit OTP  -> POST /api/auth/verify-otp (returns resetToken)
//   3. new + confirm password -> POST /api/auth/reset-password
export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function sendOtp(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/api/auth/forgot-password', { email });
      setNotice('If that email is registered, a 6-digit OTP has been sent. It is valid for 10 minutes.');
      setStep(2);
    } catch (err) {
      setError(errorMessage(err, 'Could not send OTP.'));
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/api/auth/verify-otp', { email, otp });
      setResetToken(data.resetToken);
      setNotice('OTP verified — set your new password.');
      setStep(3);
    } catch (err) {
      setError(errorMessage(err, 'OTP verification failed.'));
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/api/auth/reset-password', {
        email, resetToken, newPassword, confirmPassword,
      });
      // Straight back to login with a success hint.
      navigate('/login', { state: { resetDone: true } });
    } catch (err) {
      setError(errorMessage(err, 'Could not reset password.'));
      setBusy(false);
    }
  }

  return (
    <div className="card form-card">
      <h2>Forgot password</h2>

      {notice && <p className="success">{notice}</p>}
      {error && <p className="error">{error}</p>}

      {step === 1 && (
        <form onSubmit={sendOtp}>
          <p className="muted">Enter your account email and we'll send you a one-time code.</p>
          <label>Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </label>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send OTP'}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verifyOtp}>
          <label>6-digit OTP
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              pattern="\d{6}"
              placeholder="e.g. 123456"
              required
              autoFocus
            />
          </label>
          <button className="btn" type="submit" disabled={busy || otp.length !== 6}>
            {busy ? 'Verifying…' : 'Verify OTP'}
          </button>
          <button
            type="button"
            className="btn-link"
            onClick={(e) => { setStep(1); setNotice(''); setOtp(''); }}
          >
            Didn't get it? Send again
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={resetPassword}>
          <label>New password
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
              autoFocus
            />
            <small className="muted">At least 8 characters.</small>
          </label>
          <label>Confirm password
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Change password'}
          </button>
        </form>
      )}

      <p className="muted">
        Remembered it? <Link to="/login">Back to login</Link>
      </p>
    </div>
  );
}
