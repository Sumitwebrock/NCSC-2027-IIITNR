import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { MetricCard } from '../../components/common/MetricCard';
import { LifeBuoy, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const HelpdeskReports = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.listTickets();
        setMetrics(res.metrics);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const categoryDistribution = [
    { category: 'Accommodation', count: 8 },
    { category: 'Registration', count: 6 },
    { category: 'Evaluation Stall', count: 5 },
    { category: 'Schedule & Time', count: 4 },
    { category: 'Technical/App', count: 3 },
    { category: 'Medical/General', count: 2 }
  ];

  const hourlyResolution = [
    { hour: '09:00 AM', raised: 4, resolved: 3 },
    { hour: '11:00 AM', raised: 8, resolved: 6 },
    { hour: '01:00 PM', raised: 6, resolved: 7 },
    { hour: '03:00 PM', raised: 5, resolved: 4 },
    { hour: '05:00 PM', raised: 3, resolved: 4 }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Helpdesk Service Analytics & SLA Reports
        </h1>
        <p className="text-xs text-slate-500">Response time metrics, category breakdowns, and escalation trends</p>
      </div>

      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Average First Response"
          value="8.4 mins"
          subtitle="Target SLA: < 15 mins"
          icon={<Clock className="w-5 h-5 text-ncsc-teal" />}
          accent="teal"
        />
        <MetricCard
          title="Resolution Rate"
          value="92.4%"
          subtitle="Same-day ticket closure"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          accent="emerald"
        />
        <MetricCard
          title="Admin Escalations"
          value={metrics?.escalated || 3}
          subtitle="Critical hardware / medical"
          icon={<AlertTriangle className="w-5 h-5 text-rose-600" />}
          accent="rose"
        />
        <MetricCard
          title="Active Queue"
          value={metrics?.inProgress || 4}
          subtitle="Currently assigned"
          icon={<LifeBuoy className="w-5 h-5 text-sky-800" />}
          accent="navy"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Tickets by Category Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="category" type="category" width={110} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0E8C86" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Hourly Intake vs Resolution Velocity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyResolution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="raised" fill="#B86E00" name="Raised" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" fill="#10B981" name="Resolved" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
