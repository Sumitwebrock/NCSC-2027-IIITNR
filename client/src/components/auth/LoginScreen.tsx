import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Download, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEMO_MODE, demoValue } from '../../config/demo';
import { isIOS, isStandalone, promptInstall } from '../../services/push';

export type LoginTone = 'sun' | 'sky' | 'olive' | 'orchid' | 'mint' | 'coral';

const TONE: Record<LoginTone, string> = {
  sun: 'bg-ncsc-sun text-ncsc-ink',
  sky: 'bg-ncsc-sky text-ncsc-ink',
  olive: 'bg-ncsc-olive text-ncsc-ink',
  orchid: 'bg-ncsc-orchid text-ncsc-ink',
  mint: 'bg-ncsc-mint text-ncsc-ink',
  coral: 'bg-ncsc-coral text-ncsc-ink'
};

interface LoginScreenProps {
  /** Two-line title, e.g. ["State Mentor", "Sign in"] */
  title: [string, string];
  description: string;
  tone: LoginTone;
  icon: React.ReactNode;
  usernameLabel: string;
  usernamePlaceholder: string;
  demoUsername: string;
  redirectTo: string;
  submitLabel: string;
  footnote: string;
  /** Participant IDs are upper-case and monospaced */
  participantId?: boolean;
  /** Admin portals: show a TOTP step when the server asks for it */
  twoFactor?: boolean;
  showInstall?: boolean;
}

const fieldCls =
  'w-full h-14 px-5 rounded-full bg-white border border-black/10 text-[15px] text-ncsc-ink placeholder:text-slate-400 focus:border-ncsc-ink focus:ring-4 focus:ring-black/5 transition';

export const LoginScreen: React.FC<LoginScreenProps> = (p) => {
  const [username, setUsername] = useState(demoValue(p.demoUsername));
  const [password, setPassword] = useState(demoValue('ncsc@2026'));
  const [totp, setTotp] = useState(demoValue('123456'));
  const [needs2FA, setNeeds2FA] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login(username.trim(), password, needs2FA ? totp.trim() : undefined);
      if (res?.requires2FA) setNeeds2FA(true);
      else navigate(p.redirectTo);
    } catch (err: any) {
      setError(err.message || 'Sign-in failed. Check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  const install = async () => {
    if (await promptInstall()) return;
    alert(
      isIOS()
        ? 'On iPhone: tap the Share button in Safari, then "Add to Home Screen".'
        : 'Open the browser menu (⋮) and choose "Install app" or "Add to Home screen".'
    );
  };

  return (
    <div className="min-h-screen bg-ncsc-surface font-sans">
      <div className="page-enter max-w-md mx-auto px-4 pt-4 pb-10 min-h-screen flex flex-col">
        <div className="flex items-center justify-between">
          <Link to="/login" className="btn-circle" aria-label="All portals">
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </div>

        <h1 className="mt-6 text-[28px] leading-tight font-semibold tracking-tight text-ncsc-ink">
          {p.title[0]} {p.title[1].toLowerCase()}
        </h1>

        {/* Role tile */}
        <div className={`mt-6 gloss rounded-card p-5 ${TONE[p.tone]}`}>
          <div className="flex items-start justify-between gap-4">
            <p className="text-[14px] leading-snug max-w-[16rem] opacity-80">{p.description}</p>
            <span className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-white/45`}>
              {p.icon}
            </span>
          </div>
          <p className="mt-6 text-[13px] font-medium opacity-70">IIIT Naya Raipur · National Child Science Congress</p>
        </div>

        <form onSubmit={submit} className="mt-4 card-soft p-3 space-y-2">
          {error && <div className="mx-1 mt-1 px-4 py-3 rounded-2xl bg-rose-50 text-rose-700 text-[13px]">{error}</div>}

          {!needs2FA ? (
            <>
              <label className="block">
                <span className="sr-only">{p.usernameLabel}</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(p.participantId ? e.target.value.toUpperCase() : e.target.value)}
                  placeholder={p.usernamePlaceholder}
                  aria-label={p.usernameLabel}
                  autoComplete="username"
                  autoCapitalize={p.participantId ? 'characters' : 'none'}
                  className={`${fieldCls} ${p.participantId ? 'font-mono tracking-wide' : ''}`}
                  required
                />
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  className={`${fieldCls} pr-16`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-1.5 top-1.5 w-11 h-11 rounded-full flex items-center justify-center text-slate-500 hover:bg-ncsc-paper"
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-3 px-3 pt-2">
                <span className="w-10 h-10 rounded-full bg-ncsc-sun flex items-center justify-center">
                  <KeyRound className="w-[18px] h-[18px]" />
                </span>
                <p className="text-[13px] text-slate-600 leading-snug">
                  Enter the 6-digit code from your authenticator app.
                  {DEMO_MODE && <> Demo code: <code>123456</code></>}
                </p>
              </div>
              <input
                value={totp}
                onChange={(e) => setTotp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                aria-label="Authenticator code"
                className={`${fieldCls} text-center font-mono text-xl tracking-[0.5em]`}
                autoFocus
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="group w-full h-14 pl-6 pr-1.5 rounded-full bg-ncsc-ink text-white flex items-center justify-between disabled:opacity-60 shadow-[0_12px_24px_-12px_rgba(0,0,0,0.6)] active:scale-[0.99] transition"
          >
            <span className="text-[15px] font-medium">
              {loading ? 'Please wait…' : needs2FA ? 'Verify & sign in' : p.twoFactor ? 'Continue' : p.submitLabel}
            </span>
            <span className="w-11 h-11 rounded-full bg-ncsc-sun text-ncsc-ink flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight className="w-5 h-5" />
            </span>
          </button>
        </form>

        {p.showInstall && !isStandalone() && (
          <button onClick={install} className="mt-3 w-full h-14 px-5 rounded-full bg-white/70 border border-black/5 flex items-center justify-center gap-2 text-[14px] text-ncsc-ink">
            <Download className="w-[18px] h-[18px]" /> Install the NCSC app on this phone
          </button>
        )}

        <p className="mt-auto pt-8 text-center text-[13px] text-slate-500">
          {p.footnote}{' '}
          <Link to="/login" className="text-ncsc-ink font-medium underline underline-offset-4">
            Other portals
          </Link>
        </p>
      </div>
    </div>
  );
};
