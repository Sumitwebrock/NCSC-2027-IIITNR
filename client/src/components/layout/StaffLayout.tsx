import { NotificationBellButton } from '../common/PhoneAppCard';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  QrCode,
  FileText,
  Calendar,
  LifeBuoy,
  Settings,
  Bell,
  LogOut,
  Award,
  ChevronRight,
  ShieldCheck,
  Building,
  Sliders,
  Printer,
  Compass,
  CheckCircle2,
  Menu,
  X
} from 'lucide-react';

interface StaffLayoutProps {
  children: React.ReactNode;
}

export const StaffLayout: React.FC<StaffLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Build role-specific sidebar navigation
  const getNavItems = () => {
    if (!user) return [];

    switch (user.role) {
      case 'SUPER_ADMIN':
        return [
          { label: 'Overview', path: '/superadmin/overview', icon: <LayoutDashboard className="w-5 h-5" /> },
          { label: 'Users & Roles', path: '/superadmin/users-roles', icon: <Users className="w-5 h-5" /> },
          { label: 'User Accounts', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
          { label: 'States & Mentors', path: '/superadmin/states-mentors', icon: <Building className="w-5 h-5" /> },
          { label: 'Evaluation Panels', path: '/superadmin/panels', icon: <Award className="w-5 h-5" /> },
          { label: 'Registration Settings', path: '/superadmin/reg-settings', icon: <Sliders className="w-5 h-5" /> },
          { label: 'Manage Events', path: '/superadmin/events', icon: <Calendar className="w-5 h-5" /> },
          { label: 'Reports', path: '/superadmin/reports', icon: <FileText className="w-5 h-5" /> },
          { label: 'Audit Logs', path: '/superadmin/audit-logs', icon: <ShieldCheck className="w-5 h-5" /> },
          { label: 'System Settings', path: '/superadmin/system-settings', icon: <Settings className="w-5 h-5" /> },
        ];
      case 'ADMIN':
        return [
          { label: 'Operations Dashboard', path: '/admin/operations', icon: <LayoutDashboard className="w-5 h-5" /> },
          { label: 'User Accounts', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
          { label: 'Announcements', path: '/admin/announcements', icon: <Bell className="w-5 h-5" /> },
          { label: 'Event Information', path: '/admin/event-info', icon: <Calendar className="w-5 h-5" /> },
          { label: 'Reports', path: '/admin/reports', icon: <FileText className="w-5 h-5" /> },
          { label: 'Helpdesk Queue', path: '/helpdesk/queue', icon: <LifeBuoy className="w-5 h-5" /> },
        ];
      case 'REG_DESK':
        return [
          { label: 'Search & Verify', path: '/regdesk/search', icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: 'New Registration', path: '/regdesk/new', icon: <Users className="w-5 h-5" /> },
          { label: 'Duplicate Check', path: '/regdesk/duplicate-check', icon: <ShieldCheck className="w-5 h-5" /> },
          { label: 'ID Cards & Print', path: '/regdesk/cards', icon: <Printer className="w-5 h-5" /> },
          { label: 'Check-In Scanner', path: '/regdesk/checkin', icon: <QrCode className="w-5 h-5" /> },
          { label: 'Corrections', path: '/regdesk/corrections', icon: <FileText className="w-5 h-5" /> },
          { label: 'Statistics', path: '/regdesk/stats', icon: <LayoutDashboard className="w-5 h-5" /> },
          { label: 'Help & Tickets', path: '/regdesk/tickets', icon: <LifeBuoy className="w-5 h-5" /> },
        ];
      case 'MENTOR':
        return [
          { label: 'State Dashboard', path: '/mentor/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
          { label: 'My Students', path: '/mentor/students', icon: <Users className="w-5 h-5" /> },
          { label: 'Register Student', path: '/mentor/register', icon: <Users className="w-5 h-5" /> },
          { label: 'Tracking & Check-in', path: '/mentor/tracking', icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: 'Evaluation Progress', path: '/mentor/evaluations', icon: <Award className="w-5 h-5" /> },
          { label: 'Announcements', path: '/mentor/announcements', icon: <Bell className="w-5 h-5" /> },
          { label: 'Reports', path: '/mentor/reports', icon: <FileText className="w-5 h-5" /> },
          { label: 'Help & Tickets', path: '/mentor/tickets', icon: <LifeBuoy className="w-5 h-5" /> },
        ];
      case 'JUDGE':
        return [
          { label: 'Assigned Projects', path: '/judge/projects', icon: <Award className="w-5 h-5" /> },
          { label: 'Submitted Evaluations', path: '/judge/submitted', icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: 'Help & Tickets', path: '/judge/tickets', icon: <LifeBuoy className="w-5 h-5" /> },
        ];
      case 'VOLUNTEER':
        return [
          { label: 'QR Entry Scanner', path: '/volunteer/dashboard', icon: <QrCode className="w-5 h-5" /> },
          { label: 'Events Attendance', path: '/volunteer/events', icon: <Calendar className="w-5 h-5" /> },
          { label: 'Help & Tickets', path: '/volunteer/tickets', icon: <LifeBuoy className="w-5 h-5" /> },
        ];
      case 'HELPDESK':
        return [
          { label: 'Ticket Queue', path: '/helpdesk/queue', icon: <LifeBuoy className="w-5 h-5" /> },
          { label: 'Support Reports', path: '/helpdesk/reports', icon: <FileText className="w-5 h-5" /> },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  const roleLabel = (user?.role || '').replace(/_/g, ' ').toLowerCase();
  const initials = (user?.fullName || 'U').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="min-h-screen bg-ncsc-surface flex flex-col font-sans">
      <div className="flex flex-1 relative">
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/25 backdrop-blur-sm z-40 lg:hidden animate-overlay" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Floating sidebar panel */}
        <aside
          className={`fixed lg:sticky top-0 z-40 h-screen w-[272px] p-3 shrink-0 transition-transform lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-full glass rounded-3xl flex flex-col overflow-hidden">
            <div className="px-5 pt-5 pb-4 flex items-center justify-between">
              <div className="leading-tight">
                <p className="text-[18px] font-semibold tracking-tight text-ncsc-ink">NCSC 2026</p>
                <p className="text-[11px] text-slate-500">IIIT NR</p>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden btn-circle w-9 h-9" aria-label="Close menu">
                <X className="w-4 h-4" />
              </button>
            </div>

            <SidebarNav items={navItems} pathname={location.pathname} onNavigate={() => setSidebarOpen(false)} />

            <div className="m-3 p-2 rounded-full bg-white/60 border border-white/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-ncsc-sky text-ncsc-ink flex items-center justify-center font-semibold text-xs shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[13px] font-medium text-ncsc-ink truncate">{user?.fullName}</p>
                  <p className="text-[11px] text-slate-500 capitalize">{roleLabel}</p>
                </div>
              </div>
              <button onClick={handleLogout} title="Sign out" className="btn-circle w-9 h-9 shrink-0" aria-label="Sign out">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar on the canvas */}
          <header className="sticky top-0 z-30 glass-header px-4 lg:px-8 pt-3 pb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden btn-circle" aria-label="Open menu">
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-slate-500">National Child Science Congress</p>
                <p className="text-[15px] font-semibold text-ncsc-ink truncate">IIIT Naya Raipur Platform</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white/60 border border-white/80 backdrop-blur text-[13px] text-ncsc-ink">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
              <span className="hidden sm:inline-flex items-center h-10 px-4 rounded-full bg-ncsc-sun text-[13px] font-medium text-ncsc-ink capitalize">
                {roleLabel}
              </span>
              <div className="btn-circle p-0 overflow-hidden [&>button]:w-full [&>button]:h-full [&>button]:rounded-full [&>button]:flex [&>button]:items-center [&>button]:justify-center">
                <NotificationBellButton />
              </div>
              <button onClick={handleLogout} className="btn-circle" aria-label="Sign out" title="Sign out">
                <LogOut className="w-[18px] h-[18px]" />
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 lg:px-8 pb-10 pt-2 max-w-7xl w-full mx-auto">
            <div key={location.pathname} className="page-enter">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
};

type NavItem = { label: string; path: string; icon: React.ReactNode };

/** Sidebar links with a yellow glass pill that glides to the active item. */
const SidebarNav: React.FC<{ items: NavItem[]; pathname: string; onNavigate: () => void }> = ({ items, pathname, onNavigate }) => {
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const activeIndex = items.findIndex((i) => pathname.startsWith(i.path));
  const [pill, setPill] = useState<{ y: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = refs.current[activeIndex];
    setPill(el ? { y: el.offsetTop, h: el.offsetHeight } : null);
  }, [activeIndex, items.length]);

  return (
    <nav className="relative flex-1 px-3 pb-3 space-y-1 overflow-y-auto">
      {pill && (
        <span
          aria-hidden
          className="glass-pill absolute left-3 right-3 top-0 rounded-full"
          style={{ transform: `translateY(${pill.y}px)`, height: pill.h }}
        />
      )}
      {items.map((item, i) => {
        const active = i === activeIndex;
        return (
          <Link
            key={item.path}
            ref={(el) => (refs.current[i] = el)}
            to={item.path}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`group relative z-10 flex items-center gap-3 pl-1.5 pr-3 py-1.5 rounded-full text-[13px] ${
              active ? 'text-ncsc-ink font-medium' : 'text-slate-600 hover:bg-white/50 hover:text-ncsc-ink'
            }`}
          >
            <span
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 [&>svg]:w-[18px] [&>svg]:h-[18px] ${
                active ? 'bg-white/80 text-ncsc-ink scale-105' : 'bg-white/50 text-slate-500 group-hover:bg-white'
              }`}
            >
              {item.icon}
            </span>
            <span className="flex-1 truncate">{item.label}</span>
            <ChevronRight className={`w-4 h-4 transition-all duration-300 ${active ? 'opacity-50 translate-x-0' : 'opacity-0 -translate-x-1'}`} />
          </Link>
        );
      })}
    </nav>
  );
};
