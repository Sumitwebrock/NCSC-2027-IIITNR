import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { MetricCard } from '../../components/common/MetricCard';
import { useNotifications } from '../../context/NotificationContext';
import { Users, CheckCircle2, Award, LifeBuoy, CheckCheck, ArrowRight, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

export const SuperAdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const { addToast } = useNotifications();

  const loadData = async () => {
    try {
      const res = await api.getSuperAdminOverview();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle = async (key, currentValue) => {
    try {
      await api.updateSystemToggle({ key, value: !currentValue });
      addToast('info', 'Control Updated', `${key} set to ${!currentValue}`);
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  const handleApproveResults = async () => {
    if (
      !window.confirm(
        'Are you sure you want to approve and publish final results? This will calculate national ranks and make scores visible to all student participants.'
      )
    ) {
      return;
    }

    setApproving(true);
    try {
      const res = await api.approveResults();
      addToast('success', 'Results Approved & Published', res.message);
      confetti({ particleCount: 150, spread: 90 });
      loadData();
    } catch (err) {
      addToast('error', 'Approval Error', err.message);
    } finally {
      setApproving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading master control center...</div>;
  if (!data) return <div className="py-20 text-center text-xs text-slate-500">Overview unavailable</div>;

  const m = data.metrics;
  const ctrl = data.controls;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass rounded-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold text-ncsc-teal">Level 2 Complete Governance</span>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink mt-1">
            Super Administrator Control Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Global state controls, national ranking authorization, panel governance, and immutable audit tracking
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleApproveResults}
            disabled={approving || ctrl.resultsPublished}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all  ${
              ctrl.resultsPublished
                ? 'bg-ncsc-mint-soft text-emerald-800 border border-emerald-300'
                : 'bg-ncsc-sun hover:brightness-95 text-ncsc-ink'
            }`}
          >
            <CheckCheck className="w-4 h-4" />
            {ctrl.resultsPublished ? 'Results Published to Participants' : 'Approve & Publish Results'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <MetricCard
          title="Total Enrolled"
          value={m.totalStudents}
          subtitle="35 States & UTs"
          icon={<Users className="w-4 h-4" />}
          accent="navy"
        />
        <MetricCard
          title="Registered at Desk"
          value={m.registered}
          subtitle="Identity cards active"
          icon={<CheckCircle2 className="w-4 h-4 text-ncsc-teal" />}
          accent="teal"
        />
        <MetricCard
          title="Checked In"
          value={m.checkedIn}
          subtitle="On-campus delegates"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          accent="emerald"
        />
        <MetricCard
          title="Active Panels"
          value={m.totalPanels}
          subtitle="Panels A through E"
          icon={<Award className="w-4 h-4 text-fuchsia-800" />}
          accent="navy"
        />
        <MetricCard
          title="Open Tickets"
          value={m.openTickets}
          subtitle="Support queue items"
          icon={<LifeBuoy className="w-4 h-4 text-ncsc-amber" />}
          accent="amber"
        />
      </div>

      {/* Global State Toggles */}
      <div className="glass rounded-card p-6 space-y-4">
        <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Master Operational State Controls</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          {/* Registration Window */}
          <div className="p-4 rounded-xl border border-black/[0.07] bg-ncsc-paper flex justify-between items-center">
            <div>
              <span className="font-semibold text-slate-800 block text-sm">Participant Registration</span>
              <span className="text-slate-500 text-[11px]">
                {ctrl.registrationOpen ? 'Desks currently accepting new students' : 'Registration closed by Admin'}
              </span>
            </div>
            <button
              onClick={() => handleToggle('registration_open', ctrl.registrationOpen)}
              className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition-colors ${
                ctrl.registrationOpen ? 'bg-ncsc-sun text-ncsc-ink' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {ctrl.registrationOpen ? 'OPEN' : 'CLOSED'}
            </button>
          </div>

          {/* Score Editing Lock */}
          <div className="p-4 rounded-xl border border-black/[0.07] bg-ncsc-paper flex justify-between items-center">
            <div>
              <span className="font-semibold text-slate-800 block text-sm">Score Editing Lock</span>
              <span className="text-slate-500 text-[11px]">
                {ctrl.scoreEditingLocked
                  ? 'Judges prevented from altering submissions'
                  : 'Judges can submit evaluations'}
              </span>
            </div>
            <button
              onClick={() => handleToggle('score_editing_locked', ctrl.scoreEditingLocked)}
              className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition-colors ${
                ctrl.scoreEditingLocked ? 'bg-rose-600 text-white' : 'bg-ncsc-sun text-ncsc-ink'
              }`}
            >
              {ctrl.scoreEditingLocked ? 'LOCKED' : 'UNLOCKED'}
            </button>
          </div>

          {/* Results Publication Status */}
          <div className="p-4 rounded-xl border border-black/[0.07] bg-ncsc-paper flex justify-between items-center">
            <div>
              <span className="font-semibold text-slate-800 block text-sm">National Results</span>
              <span className="text-slate-500 text-[11px]">
                {ctrl.resultsPublished ? 'Visible to participants on student app' : 'Scores hidden until approval'}
              </span>
            </div>
            <span
              className={`px-3 py-1.5 rounded-xl font-semibold text-xs ${
                ctrl.resultsPublished
                  ? 'bg-ncsc-mint-soft text-emerald-800 border border-emerald-300'
                  : 'bg-ncsc-sun-soft text-amber-800 border border-amber-300'
              }`}
            >
              {ctrl.resultsPublished ? 'PUBLISHED' : 'AWAITING APPROVAL'}
            </span>
          </div>
        </div>
      </div>

      {/* Panels Progress Grid */}
      <div className="glass rounded-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Evaluation Completion by Panel</h3>
          <Link
            to="/superadmin/panels"
            className="text-xs font-semibold text-ncsc-teal hover:underline flex items-center gap-1"
          >
            Manage Panels & Allocation <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {data.panelProgress?.map((p) => (
            <div key={p.id} className="p-3.5 rounded-xl border border-black/[0.04] bg-ncsc-paper space-y-2">
              <span className="font-semibold text-slate-800 block truncate" title={p.name}>
                {p.name}
              </span>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>
                  {p.evaluatedProjects} / {p.totalProjects} Evaluated
                </span>
                <span className="font-semibold text-ncsc-teal">{p.percentage}%</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-ncsc-sun h-full rounded-full transition-all" style={{ width: `${p.percentage}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Latest Audit Log Entries */}
      <div className="glass rounded-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy flex items-center gap-2">
            <Clock className="w-4 h-4 text-ncsc-teal" /> Immutable Security Audit Trail
          </h3>
          <Link
            to="/superadmin/audit-logs"
            className="text-xs font-semibold text-ncsc-teal hover:underline flex items-center gap-1"
          >
            Full Audit Logs <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-2 text-xs">
          {data.recentLogs?.slice(0, 6).map((log) => (
            <div
              key={log.id}
              className="p-2.5 rounded-full border border-black/[0.04] bg-ncsc-paper flex justify-between items-center"
            >
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded text-[11px] bg-slate-200 text-slate-700 font-semibold">
                  {log.role.replace(/_/g, ' ')}
                </span>
                <span className="font-semibold text-slate-900">{log.action.replace(/_/g, ' ')}</span>
                <span className="text-slate-500 font-mono text-[11px] truncate max-w-sm">{log.record}</span>
              </div>
              <span className="text-slate-400 text-[11px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
