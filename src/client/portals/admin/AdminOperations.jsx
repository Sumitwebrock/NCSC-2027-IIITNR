import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { MetricCard } from '../../components/common/MetricCard';
import { Users, CheckCircle2, LifeBuoy, Award, Clock } from 'lucide-react';

export const AdminOperations = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getAdminOperations();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading operations center...</div>;
  if (!data) return <div className="py-20 text-center text-xs text-slate-500">Operations data unavailable</div>;

  const m = data.metrics;
  const regPercent = m.totalStudents > 0 ? Math.round((m.registered / m.totalStudents) * 100) : 0;
  const checkinPercent = m.totalStudents > 0 ? Math.round((m.checkedIn / m.totalStudents) * 100) : 0;
  const hostelPercent = m.totalStudents > 0 ? Math.round((m.hostelAllotted / m.totalStudents) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Admin Operations Control Center
        </h1>
        <p className="text-xs text-slate-500">Day-to-day coordination, cross-team queues, and live event monitoring</p>
      </div>

      {/* KPI Cards */}
      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Registered Delegates"
          value={m.registered}
          subtitle={`${regPercent}% of ${m.totalStudents} enrolled`}
          icon={<Users className="w-5 h-5 text-ncsc-teal" />}
          accent="teal"
        />
        <MetricCard
          title="Physically Checked In"
          value={m.checkedIn}
          subtitle={`${checkinPercent}% on campus`}
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          accent="emerald"
        />
        <MetricCard
          title="Open Support Tickets"
          value={m.openTickets}
          subtitle="Across all categories"
          icon={<LifeBuoy className="w-5 h-5 text-ncsc-amber" />}
          accent="amber"
        />
        <MetricCard
          title="Evaluations Completed"
          value={m.evaluationsCompleted}
          subtitle="Submitted by panels"
          icon={<Award className="w-5 h-5 text-sky-800" />}
          accent="navy"
        />
      </div>

      {/* Event Progress Bars */}
      <div className="glass rounded-card p-6 space-y-4">
        <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Overall Campus Milestones</h3>
        <div className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-700">Registration Desk Clearance</span>
              <span className="text-ncsc-teal">
                {regPercent}% ({m.registered} / {m.totalStudents})
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div className="bg-ncsc-sun h-full rounded-full transition-all" style={{ width: `${regPercent}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-700">Physical Campus Gate Check-In</span>
              <span className="text-emerald-700">
                {checkinPercent}% ({m.checkedIn} / {m.totalStudents})
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div className="bg-ncsc-sun h-full rounded-full transition-all" style={{ width: `${checkinPercent}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-700">Hostel Residential Keys Issued</span>
              <span className="text-amber-700">
                {hostelPercent}% ({m.hostelAllotted} / {m.totalStudents})
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-ncsc-amber h-full rounded-full transition-all"
                style={{ width: `${hostelPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Activity Feed Across Teams */}
      <div className="glass rounded-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-ncsc-teal" />
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Live Cross-Department Activity Stream</h3>
        </div>

        <div className="space-y-2.5 text-xs">
          {data.activityFeed?.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-full border border-black/[0.04] bg-ncsc-paper flex justify-between items-center"
            >
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded text-[11px] bg-slate-200 text-slate-700 font-semibold">
                  {item.role.replace(/_/g, ' ')}
                </span>
                <div>
                  <p className="font-semibold text-slate-800">
                    {item.action.replace(/_/g, ' ')} · {item.record}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono truncate max-w-md">{item.details}</p>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 whitespace-nowrap">
                {new Date(item.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
