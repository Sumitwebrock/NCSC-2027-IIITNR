import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Users, CheckCircle2, Award, AlertCircle, Bell, ArrowRight, FileText } from 'lucide-react';

export const MentorDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const tracking = await api.getMentorTracking();
        setData(tracking);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading state dashboard...</div>;
  if (!data) return <div className="py-20 text-center text-xs text-slate-500">State data unavailable</div>;

  const m = data.metrics;
  const evalPercent = m.totalStudents > 0 ? Math.round((m.checkedIn / m.totalStudents) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* State Header Banner */}
      <div className="glass rounded-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold text-ncsc-teal">State Contingent Overview</span>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink mt-1">
            State Dashboard · {data.state.name} ({data.state.code})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Coordination and monitoring for all {m.totalStudents} student delegates and guide teachers.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/mentor/register"
            className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            + Register Student
          </Link>
          <Link
            to="/mentor/reports"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            Export Reports
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Assigned Students"
          value={m.totalStudents}
          subtitle={`Total contingent: ${data.state.name}`}
          icon={<Users className="w-5 h-5" />}
          accent="navy"
        />
        <MetricCard
          title="Registered at Desk"
          value={m.registered}
          subtitle={`${Math.round((m.registered / m.totalStudents) * 100)}% verified`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="teal"
        />
        <MetricCard
          title="Physically Checked In"
          value={m.checkedIn}
          subtitle={`${m.checkedIn} of ${m.totalStudents} on campus`}
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          accent="emerald"
        />
        <MetricCard
          title="Hostel Allotted"
          value={m.hostelAllotted}
          subtitle="Residential keys issued"
          icon={<Award className="w-5 h-5 text-ncsc-amber" />}
          accent="amber"
        />
      </div>

      {/* Evaluation & Check-in Progress Bar */}
      <div className="glass rounded-card p-5 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-slate-800">Arrival & Check-in Rate</span>
          <span className="font-semibold text-ncsc-teal">{evalPercent}% Complete ({m.checkedIn}/{m.totalStudents})</span>
        </div>
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-ncsc-sun h-full rounded-full transition-all duration-500"
            style={{ width: `${evalPercent}%` }}
          />
        </div>
      </div>

      {/* Students Needing Attention */}
      <div className="glass rounded-card p-5 space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-ncsc-amber" />
            <h3 className="font-serif font-semibold text-sm text-slate-900">Students Needing Attention</h3>
          </div>
          <Link to="/mentor/students" className="text-xs font-semibold text-ncsc-teal hover:underline flex items-center gap-1">
            View All Roster <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-black/[0.04] text-slate-400 font-semibold">
                <th className="pb-2">Participant ID</th>
                <th className="pb-2">Student Name</th>
                <th className="pb-2">School</th>
                <th className="pb-2">Status Issue</th>
                <th className="pb-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {data.needingAttention.map((s: any) => (
                <tr key={s.id} className="hover:bg-ncsc-paper/70">
                  <td className="py-3 font-mono font-semibold text-ncsc-teal">{s.participantId}</td>
                  <td className="py-3 font-semibold text-slate-800">{s.fullName}</td>
                  <td className="py-3 text-slate-500">{s.school}</td>
                  <td className="py-3">
                    <StatusBadge status={!s.checkedInAt ? 'Not Checked In' : s.registrationStatus} />
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/mentor/students/${s.id}`}
                      className="text-ncsc-teal hover:underline font-semibold"
                    >
                      Inspect Record
                    </Link>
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
