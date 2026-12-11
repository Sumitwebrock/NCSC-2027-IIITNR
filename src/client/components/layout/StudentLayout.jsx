import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import AnimatedIcon from '../common/AnimatedIcon';
import { api } from '../../services/api';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Home, Calendar, LifeBuoy, User, QrCode, LogOut, ArrowLeft, Bell } from 'lucide-react';

const NAV = [
  { label: 'Home', path: '/student/home', icon: Home, motion: 'hop' },
  { label: 'Events', path: '/student/workshops', icon: Calendar, motion: 'tilt' },
  { label: 'Notices', path: '/student/announcements', icon: Bell, motion: 'ring' },
  { label: 'Help', path: '/student/help', icon: LifeBuoy, motion: 'spin' },
  { label: 'Profile', path: '/student/profile', icon: User, motion: 'nod' }
];

export const StudentLayout = ({ children }) => {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/student/home';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-ncsc-surface flex flex-col font-sans pb-28">
      {/* Top bar: round buttons on a soft canvas */}
      <header className="sticky top-0 z-30 glass-header">
        <div className="max-w-lg w-full mx-auto px-4 pt-3 pb-2 flex items-center justify-between">
          {isHome ? (
            <div className="leading-tight">
              <p className="text-[18px] font-semibold tracking-tight text-ncsc-ink">NCSC 2026</p>
              <p className="text-[11px] text-slate-500">IIIT NR</p>
            </div>
          ) : (
            <button onClick={() => navigate(-1)} className="btn-circle" aria-label="Back">
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2">
            <Link to="/student/id-card" className="btn-circle" aria-label="My ID card" title="My ID card">
              <QrCode className="w-[18px] h-[18px]" />
            </Link>
            <button onClick={handleLogout} className="btn-circle" aria-label="Sign out" title="Sign out">
              <LogOut className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-2">
        <div key={location.pathname} className="page-enter">
          {children}
        </div>
      </main>

      <GlassTabBar pathname={location.pathname} />
    </div>
  );
};

/** Floating frosted-glass tab bar; a glass pill slides to the active tab. */
const SEEN_KEY = 'ncsc.seenNotices';

/** Counts live notices this phone has not opened yet; opening the Notices tab marks them seen. */
function useUnreadNotices(pathname) {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const list = (await api.getAnnouncements()).filter((a) => a.status === 'LIVE');
        const seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'));
        if (pathname.startsWith('/student/announcements')) {
          localStorage.setItem(SEEN_KEY, JSON.stringify(list.map((a) => a.id)));
          if (alive) setUnread(0);
        } else if (alive) {
          setUnread(list.filter((a) => !seen.has(a.id)).length);
        }
      } catch {
        /* offline: keep the last count */
      }
    };
    check();
    const t = setInterval(check, 60_000);
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [pathname]);
  return unread;
}

const GlassTabBar = ({ pathname }) => {
  const unread = useUnreadNotices(pathname);
  const barRef = useRef(null);
  const itemRefs = useRef([]);
  const activeIndex = NAV.findIndex((n) => pathname.startsWith(n.path));
  const [pill, setPill] = useState(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = itemRefs.current[activeIndex];
      const bar = barRef.current;
      if (!el || !bar) return setPill(null);
      setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeIndex]);

  return (
    <nav
      className="fixed bottom-4 inset-x-0 z-40 px-4 pointer-events-none"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div
        ref={barRef}
        className="glass-bar pointer-events-auto relative max-w-[24rem] mx-auto rounded-full p-1.5 flex items-center gap-1"
      >
        {pill && (
          <span
            aria-hidden
            className="glass-pill glass-pill-ink absolute top-1.5 bottom-1.5 left-0 rounded-full"
            style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
          />
        )}
        {NAV.map(({ label, path, icon, motion }, i) => {
          const active = i === activeIndex;
          return (
            <Link
              key={path}
              to={path}
              ref={(el) => (itemRefs.current[i] = el)}
              aria-label={path === '/student/announcements' && unread > 0 ? `${label}, ${unread} new` : label}
              aria-current={active ? 'page' : undefined}
              className={`relative z-10 h-12 rounded-full flex items-center justify-center gap-2 transition-colors ${active ? 'flex-[2.2] text-white' : 'flex-1 text-slate-600 hover:text-ncsc-ink'}`}
            >
              <span className="relative">
                {path === '/student/announcements' && unread > 0 && !active ? (
                  <span className="inline-flex ic-ring-loop">
                    <Bell className="w-5 h-5" />
                  </span>
                ) : (
                  <AnimatedIcon
                    icon={icon}
                    motion={motion}
                    replay={active ? 'on' : 'off'}
                    playOnMount={active}
                    delay={150}
                    className={`w-5 h-5 transition-transform duration-300 ${active ? 'scale-105' : ''}`}
                  />
                )}
                {path === '/student/announcements' && unread > 0 && !active && (
                  <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-white animate-[pop_.35s_ease]">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </span>
              {active && (
                <span key={path} className="text-sm font-medium animate-[fadeIn_.35s_ease]">
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
