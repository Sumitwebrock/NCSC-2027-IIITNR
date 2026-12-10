import { useEffect, useState } from 'react';
import CuteAvatar from './CuteAvatar';

const SHOW_MS = 2300;
const FADE_MS = 400;

/** Waving-avatar welcome shown every time the app is opened or reloaded (not on in-app page changes). Tap to skip. */
export default function WelcomeSplash() {
  const [phase, setPhase] = useState('show');

  useEffect(() => {
    if (phase !== 'show') return;
    const t = setTimeout(() => setPhase('leaving'), SHOW_MS);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const t = setTimeout(() => setPhase('done'), FADE_MS);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ncsc-paper text-ncsc-ink cursor-pointer select-none"
      style={{ transition: `opacity ${FADE_MS}ms ease`, opacity: phase === 'leaving' ? 0 : 1 }}
      onClick={() => setPhase('leaving')}
      role="dialog"
      aria-label="Welcome"
    >
      <div className="av-pop drop-shadow-[0_18px_30px_rgba(21,21,21,0.14)]">
        <CuteAvatar size={176} />
      </div>
      <h1
        className="mt-7 text-[34px] leading-none font-semibold tracking-tight"
        style={{ animation: 'riseIn .6s .35s cubic-bezier(.2,.8,.2,1) both' }}
      >
        Namaste!
      </h1>
      <p
        className="mt-3 text-[15px] text-slate-500"
        style={{ animation: 'riseIn .6s .5s cubic-bezier(.2,.8,.2,1) both' }}
      >
        Welcome to NCSC · IIIT Naya Raipur
      </p>
      <span className="absolute bottom-10 text-xs text-slate-400" style={{ animation: 'overlayIn .6s 1s both' }}>
        Tap to continue
      </span>
    </div>
  );
}
