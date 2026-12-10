import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { MetricCard } from '../../components/common/MetricCard';
import { Users, CheckCircle2, Clock } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const RegDeskStatistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await api.getRegistrationStats();
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading desk analytics...</div>;
  if (!stats) return <div className="py-20 text-center text-xs text-slate-500">Analytics unavailable</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Registration Desk Operations & Analytics
        </h1>
        <p className="text-xs text-slate-500">
          Live check-in velocity, contingent arrival trends, and queue statistics
        </p>
      </div>

      {/* KPI Cards */}
      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Total Enrolled"
          value={stats.totalStudents}
          subtitle="35 States & UTs"
          icon={<Users className="w-5 h-5" />}
          accent="navy"
        />
        <MetricCard
          title="Verified & Registered"
          value={stats.registered}
          subtitle="Identity cards issued"
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="teal"
        />
        <MetricCard
          title="Physically Checked In"
          value={stats.checkedIn}
          subtitle="Through verification gates"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          accent="emerald"
        />
        <MetricCard
          title="Pending Desk Verification"
          value={stats.pendingVerification + stats.preRegistered}
          subtitle="In arrival queue"
          icon={<Clock className="w-5 h-5 text-ncsc-amber" />}
          accent="amber"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Arrivals by Hour Chart */}
        <div className="glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Participant Arrivals by Hour</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.arrivalsByHour}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0E8C86" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top States Distribution */}
        <div className="glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Top Contingent Check-ins by State</h3>
          <div className="space-y-3 pt-2">
            {stats.topStates?.map((st) => {
              const pct = st.total > 0 ? Math.round((st.checkedIn / st.total) * 100) : 0;
              return (
                <div key={st.code} className="space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-800">
                      {st.name} ({st.code})
                    </span>
                    <span className="text-slate-500 font-mono text-[11px]">
                      {st.checkedIn} / {st.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-ncsc-sun h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
