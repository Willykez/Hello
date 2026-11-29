import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, CheckCircle, AlertCircle, Bus } from 'lucide-react';
import api from '../../services/api';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const requestReset = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      const response = await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
      if (response.data.success) {
        setResetToken(response.data.resetToken || null);
        setSuccess(response.data.resetToken ? 'Demo reset session created. Set a new password below.' : 'If this account exists, reset instructions would be sent. For demo reset, use a registered email.');
      } else setError(response.data.message || 'Unable to start password reset.');
    } catch (err) { setError(err.response?.data?.message || 'Unable to start password reset.'); }
    finally { setLoading(false); }
  };

  const finishReset = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (newPassword.length < 6) return setError('Password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return setError('Passwords do not match.');
    setLoading(true);
    try {
      const response = await api.put('/auth/password', { email: email.trim().toLowerCase(), new_password: newPassword, reset_token: resetToken });
      if (response.data.success) { setSuccess('Your demo password was updated. You can now sign in.'); setResetToken(null); setNewPassword(''); setConfirmPassword(''); }
      else setError(response.data.message || 'Password reset failed.');
    } catch (err) { setError(err.response?.data?.message || 'Password reset failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'var(--gradient-mesh)' }} />
      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 font-bold text-3xl">
            <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ backgroundImage: 'var(--gradient-primary)' }}><Bus className="w-7 h-7" /></span>
            <span className="text-gradient">SafariTiketi</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-5">Reset your password</h1>
          <p className="text-gray-600 mt-2">This reset flow runs locally in demo mode.</p>
        </div>
        <div className="card p-8">
          {error && <div className="alert alert-error mb-6"><AlertCircle className="w-5 h-5" /><span>{error}</span></div>}
          {success && <div className="alert alert-success mb-6"><CheckCircle className="w-5 h-5" /><span>{success}</span></div>}
          {!resetToken ? (
            <form onSubmit={requestReset} className="space-y-5">
              <div><label className="form-label">Email address</label><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-input pl-10" placeholder="you@example.com" required autoComplete="email" /></div></div>
              <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">{loading ? 'Checking…' : 'Continue'}</button>
            </form>
          ) : (
            <form onSubmit={finishReset} className="space-y-5">
              <div><label className="form-label">New password</label><div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="form-input pl-10" required minLength={6} autoComplete="new-password" /></div></div>
              <div><label className="form-label">Confirm new password</label><input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="form-input" required minLength={6} autoComplete="new-password" /></div>
              <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">{loading ? 'Updating…' : 'Update Password'}</button>
            </form>
          )}
          <Link to="/login" className="mt-6 flex items-center justify-center gap-2 text-sm text-primary hover:text-primary-dark"><ArrowLeft className="w-4 h-4" /> Back to Sign In</Link>
        </div>
      </div>
    </div>
  );
}
export default ForgotPassword;
