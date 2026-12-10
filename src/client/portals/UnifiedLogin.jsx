import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Award, LifeBuoy, Lock, QrCode, ScanLine, ShieldCheck, Users } from 'lucide-react';

const PORTALS = [
  {
    title: 'State Mentor',
    desc: 'Delegation, pre-registration, check-in tracking',
    to: '/mentor/login',
    icon: Users,
    dot: 'bg-ncsc-sky'
  },
  {
    title: 'Registration Desk',
    desc: 'Verify, print ID cards, QR check-in',
    to: '/regdesk/login',
    icon: ScanLine,
    dot: 'bg-ncsc-olive'
  },
  {
    title: 'Volunteer',
    desc: 'Scan event passes and track entry',
    to: '/volunteer/login',
    icon: QrCode,
    dot: 'bg-ncsc-mint'
  },
  {
    title: 'Evaluation Panel',
    desc: 'Assigned projects and scoring',
    to: '/judge/login',
    icon: Award,
    dot: 'bg-ncsc-orchid'
  },
  {
    title: 'Helpdesk',
    desc: 'Tickets, replies and escalations',
    to: '/helpdesk/login',
    icon: LifeBuoy,
    dot: 'bg-ncsc-sky'
  },
  {
    title: 'Admin',
    desc: 'Operations, notices, user accounts',
    to: '/admin/login',
    icon: ShieldCheck,
    dot: 'bg-ncsc-sun'
  },
  {
    title: 'Super Admin',
    desc: 'Roles, mentors, panels, results',
    to: '/superadmin/login',
    icon: Lock,
    dot: 'bg-ncsc-coral'
  }
];

export const UnifiedLogin = () => {
  const [showHelp, setShowHelp] = useState(false);
  const list = PORTALS;

  return (
    <div className="min-h-screen bg-ncsc-surface font-sans">
      <div className="page-enter max-w-5xl mx-auto px-4 lg:px-8 pt-4 pb-12">
        <h1 className="mt-6 text-[28px] md:text-[34px] leading-tight font-semibold tracking-tight text-ncsc-ink">
          Choose your portal
        </h1>
        <p className="mt-1 text-[14px] text-slate-500">National Child Science Congress · IIIT Naya Raipur</p>

        <div className="mt-6">
          {/* Featured: participants */}
          <Link
            to="/student/login"
            className="group gloss lift bg-ncsc-sun rounded-card p-6 flex flex-col justify-between min-h-[180px]"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-ncsc-ink/65">For students</p>
                <p className="mt-1 text-[28px] leading-tight font-semibold tracking-tight text-ncsc-ink">Participant</p>
              </div>
              <span className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </span>
            </div>
            <div className="flex items-end justify-between gap-4">
              <p className="text-[14px] text-ncsc-ink/75 max-w-[18rem] leading-snug">
                Digital ID, QR pass, schedule, workshops and your evaluation slot.
              </p>
              <span className="btn-circle-ink w-14 h-14 shrink-0">
                <ArrowUpRight className="w-5 h-5" />
              </span>
            </div>
          </Link>
        </div>

        <div className="stagger mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {list.map(({ title, desc, to, icon: Icon, dot }) => (
            <Link
              key={to}
              to={to}
              className="group card-soft lift p-5 flex flex-col justify-between sm:min-h-[150px] hover:bg-white transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className={`w-12 h-12 rounded-full ${dot} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5 text-ncsc-ink" />
                </span>
                <p className="text-[17px] font-medium text-ncsc-ink leading-tight">{title}</p>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <p className="text-[13px] text-slate-500 leading-snug">{desc}</p>
                <span className="btn-circle shrink-0 group-hover:bg-ncsc-sun group-hover:text-ncsc-ink">
                  <ArrowUpRight className="w-[18px] h-[18px]" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="text-[13px] text-slate-500 underline underline-offset-4 hover:text-ncsc-ink"
          >
            {showHelp ? 'Hide help' : 'How do I sign in?'}
          </button>
          {showHelp && (
            <p className="mt-2 text-[13px] text-slate-500 max-w-md mx-auto leading-relaxed">
              Collect your login slip from the registration desk, sign in, then set your own password. Install the app
              to get notifications. Accounts are created by the Admin team.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
