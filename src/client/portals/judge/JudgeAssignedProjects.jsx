import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MetricCard } from '../../components/common/MetricCard';
import { Award, CheckCircle2, Clock, MapPin, Edit3 } from 'lucide-react';

export const JudgeAssignedProjects = () => {
  const [panel, setPanel] = useState(null);
  const [projects, setProjects] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getAssignedProjects();
        setPanel(res.panel);
        setProjects(res.projects);
        setMetrics(res.metrics);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading)
    return <div className="py-20 text-center text-xs text-slate-500">Loading assigned panel projects...</div>;
  if (!panel) return <div className="py-20 text-center text-xs text-slate-500">No panel assigned to this judge.</div>;

  return (
    <div className="space-y-6">
      <div className="glass rounded-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold text-ncsc-teal">Evaluation Committee</span>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink mt-1">{panel.name}</h1>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            Evaluation Hall: <strong className="text-slate-800">{panel.room}</strong> · Scientific Category:{' '}
            {panel.category}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      {metrics && (
        <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricCard
            title="Assigned Projects"
            value={metrics.totalAssigned}
            subtitle="In this panel"
            icon={<Award className="w-5 h-5" />}
            accent="navy"
          />
          <MetricCard
            title="Submitted & Locked"
            value={metrics.submitted}
            subtitle="Evaluations completed"
            icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
            accent="emerald"
          />
          <MetricCard
            title="Drafts in Progress"
            value={metrics.inProgress}
            subtitle="Saved draft scores"
            icon={<Edit3 className="w-5 h-5 text-ncsc-amber" />}
            accent="amber"
          />
          <MetricCard
            title="Pending Evaluation"
            value={metrics.pending}
            subtitle="Awaiting viva presentation"
            icon={<Clock className="w-5 h-5 text-sky-800" />}
            accent="teal"
          />
        </div>
      )}

      {/* Projects List */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-4">Project Title</th>
                <th className="py-3 px-4">Author & State</th>
                <th className="py-3 px-4">Scheduled Slot</th>
                <th className="py-3 px-4">Evaluation Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {projects.map((p) => {
                const myEval = p.evaluations && p.evaluations[0];
                const isSubmitted = myEval && (myEval.status === 'SUBMITTED' || myEval.status === 'LOCKED');

                return (
                  <tr key={p.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal whitespace-nowrap">
                      {p.student?.participantId}
                    </td>
                    <td className="py-3 px-4 max-w-sm">
                      <p className="font-semibold text-slate-900 leading-tight">{p.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {p.guideTeacher && `Guide: ${p.guideTeacher}`}
                      </p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="font-semibold text-slate-800">{p.student?.fullName}</p>
                      <p className="text-[11px] text-slate-500">{p.student?.state?.name}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-ncsc-teal whitespace-nowrap">
                      {p.slotTime || 'Day 2 · 10:00 AM'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={myEval?.status || 'Pending Judging'} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/judge/projects/${p.id}`}
                        className="text-slate-600 hover:text-slate-900 font-semibold"
                      >
                        Inspect
                      </Link>
                      <Link
                        to={`/judge/evaluate/${p.id}`}
                        className={`inline-block px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors ${
                          isSubmitted
                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            : 'bg-ncsc-sun text-ncsc-ink hover:brightness-95 '
                        }`}
                      >
                        {isSubmitted ? 'View Locked' : 'Score Project'}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
