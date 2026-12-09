import React, { useState } from 'react';
import { useAuth, DEMO_CREDENTIALS } from '../../context/AuthContext';
import { Role } from '../../types';
import { DEMO_MODE } from '../../config/demo';
import { ShieldCheck, ChevronDown, ChevronUp, UserCheck, Sparkles } from 'lucide-react';

export const DemoRoleSwitcher: React.FC = () => {
  const { user, fastSwitchRole, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  if (!DEMO_MODE) return null;

  const rolesList: { role: Role; label: string; badge: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Admin', badge: 'L2 Control' },
    { role: 'ADMIN', label: 'Admin', badge: 'L1 Operations' },
    { role: 'MENTOR', label: 'State Mentor', badge: 'Odisha' },
    { role: 'REG_DESK', label: 'Reg. Desk', badge: 'Desk 02' },
    { role: 'JUDGE', label: 'Judge', badge: 'Panel B' },
    { role: 'HELPDESK', label: 'Helpdesk', badge: 'Tickets' },
    { role: 'STUDENT', label: 'Student', badge: 'NCSC-CG-0142' }
  ];

  return (
    <aside aria-label="Demo role selector" className="bg-ncsc-sky-soft border-b border-black/5 text-ncsc-ink text-xs px-4 py-2 sticky top-0 z-50 transition-all shadow-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left branding & current user badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-semibold text-ncsc-ink">
            <Sparkles className="w-4 h-4 text-ncsc-amber" />
            <span className="tracking-wide text-[11px]">NCSC Demo Role Switcher</span>
          </div>
          {user && (
            <div className="flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-full border border-black/5">
              <UserCheck className="w-3.5 h-3.5 text-sky-700" />
              <span className="text-ncsc-ink">
                Active: <strong className="font-semibold">{user.fullName}</strong> ({user.role})
              </span>
            </div>
          )}
        </div>

        {/* Toggle Collapse */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-500 hover:text-ncsc-ink flex items-center gap-1 text-[11px]"
        >
          {collapsed ? 'Show Roles' : 'Hide'}
          {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Role buttons */}
      {!collapsed && (
        <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-white/10 flex flex-wrap gap-1.5 items-center">
          <span className="text-slate-400 text-[11px] mr-1">Switch Persona:</span>
          {rolesList.map((item) => {
            const isActive = user?.role === item.role;
            return (
              <button
                key={item.role}
                onClick={() => fastSwitchRole(item.role)}
                disabled={loading}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-ncsc-sun text-ncsc-ink ring-2 ring-black/10'
                    : 'bg-white hover:bg-ncsc-paper text-ncsc-ink border border-black/5'
                }`}
              >
                <span>{item.label}</span>
                <span className={`text-[10px] px-1 rounded ${isActive ? 'bg-white/60 text-ncsc-ink' : 'bg-ncsc-paper text-slate-500'}`}>
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
};
