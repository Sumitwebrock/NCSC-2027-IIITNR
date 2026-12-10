import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/** Shown instead of any page while the account still has an admin-issued temporary password. */
export const ForcePasswordChange = () => {
  const { user, refreshUser, logout } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (next.length < 8) return setError('Use at least 8 characters.');
    if (next !== confirm) return setError('The two new passwords do not match.');
    if (next === current) return setError('Choose a password different from the temporary one.');
    setBusy(true);
    try {
      await api.changePassword({ currentPassword: current, newPassword: next });
      await refreshUser();
    } catch (err) {
      setError(err.message || 'Could not change password');
    } finally {
      setBusy(false);
    }
  };

  const field =
    'w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-ncsc-teal focus:outline-none';
  return (
    <div className="min-h-screen bg-ncsc-surface flex items-center justify-center p-4">
      <form onSubmit={submit} className="glass rounded-2xl p-6 w-full max-w-sm space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-ncsc-teal" />
          <h1 className="font-serif font-semibold text-lg text-ncsc-navy">Set your own password</h1>
        </div>
        <p className="text-xs text-slate-500">
          {user?.username}: you signed in with a temporary password. Choose a new one to continue.
        </p>
        <input
          className={field}
          type="password"
          placeholder="Temporary password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          autoComplete="current-password"
          required
        />
        <input
          className={field}
          type="password"
          placeholder="New password (8+ characters)"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          autoComplete="new-password"
          required
        />
        <input
          className={field}
          type="password"
          placeholder="Repeat new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
        />
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full py-2.5 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold text-sm disabled:opacity-60"
        >
          {busy ? 'Saving…' : 'Save and continue'}
        </button>
        <button type="button" onClick={logout} className="w-full text-xs text-slate-500 hover:text-slate-700">
          Sign out
        </button>
      </form>
    </div>
  );
};
