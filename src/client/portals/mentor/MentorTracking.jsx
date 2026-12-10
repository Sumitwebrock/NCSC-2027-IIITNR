import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AlertCircle } from 'lucide-react';

export const MentorTracking = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getMentorTracking();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading tracking metrics...</div>;
  if (!data) return <div className="py-20 text-center text-xs text-slate-500">Tracking data unavailable</div>;

  const m = data.metrics;
  const calcPercent = (val) => (m.totalStudents > 0 ? Math.round((val / m.totalStudents) * 100) : 0);

  const trackers = [
    {
      label: 'Registered at Desk',
      current: m.registered,
      total: m.totalStudents,
      percent: calcPercent(m.registered),
      color: 'bg-ncsc-sun'
    },
    {
      label: 'ID Cards & QR Issued',
      current: m.idIssued,
      total: m.totalStudents,
      percent: calcPercent(m.idIssued),
      color: 'bg-blue-600'
    },
    {
      label: 'Physically Checked In',
      current: m.checkedIn,
      total: m.totalStudents,
      percent: calcPercent(m.checkedIn),
      color: 'bg-emerald-600'
    },
    {
      label: 'Hostel Rooms Allotted',
      current: m.hostelAllotted,
      total: m.totalStudents,
      percent: calcPercent(m.hostelAllotted),
      color: 'bg-amber-600'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Contingent Check-in & Arrival Tracking
        </h1>
        <p className="text-xs text-slate-500">Real-time status tracking for {data.state.name} delegation</p>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {trackers.map((t) => (
          <div key={t.label} className="glass rounded-card p-5 space-y-3">
            <span className="text-xs font-semibold text-slate-500 block">{t.label}</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-semibold font-sans text-slate-900">
                {t.current} <span className="text-xs text-slate-400">/ {t.total}</span>
              </span>
              <span className="text-xs font-semibold text-ncsc-teal">{t.percent}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className={`${t.color} h-full rounded-full transition-all duration-500`}
                style={{ width: `${t.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Pending Items Table */}
      <div className="glass rounded-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-sm text-slate-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-ncsc-amber" />
          Pending Arrival / Desk Clearance
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">School</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Recommended Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {data.needingAttention.map((s) => (
                <tr key={s.id} className="hover:bg-ncsc-paper/70">
                  <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal">{s.participantId}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{s.fullName}</td>
                  <td className="py-3 px-4 text-slate-500">{s.school}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={!s.checkedInAt ? 'Not Checked In' : s.registrationStatus} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="px-2.5 py-1 rounded-md bg-ncsc-sun-soft text-amber-800 border border-transparent font-medium text-[11px]">
                      Remind at Desk
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
