import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MetricCard } from '../../components/common/MetricCard';
import { Award, Lock, Clock, CheckCircle2 } from 'lucide-react';

export const MentorEvaluations = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getMyStudents();
        setStudents(res.students);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalProjects = students.filter((s) => s.project).length;
  const panelAllocated = students.filter((s) => s.project?.panelId).length;
  const scheduled = students.filter((s) => s.project?.slotTime).length;
  const evaluated = students.filter((s) => s.project?.evaluations && s.project.evaluations.length > 0).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Contingent Evaluation Progress
        </h1>
        <p className="text-xs text-slate-500">Track panel assignments, scheduled slots, and evaluation completion</p>
      </div>

      {/* Confidential Scores Rule Banner */}
      <div className="bg-ncsc-sky-soft border border-transparent rounded-2xl p-4 flex items-start gap-3 text-xs text-blue-900">
        <Lock className="w-4 h-4 text-ncsc-teal shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Confidentiality Policy:</strong> In compliance with NCSC evaluation protocols, individual scores
          awarded by judges remain strictly hidden and locked until the Super Administrator officially reviews and
          publishes results.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Registered Projects"
          value={totalProjects}
          subtitle="Total exhibits in state"
          icon={<Award className="w-5 h-5" />}
          accent="navy"
        />
        <MetricCard
          title="Panel Allocated"
          value={panelAllocated}
          subtitle="Assigned to Panels A–E"
          icon={<Award className="w-5 h-5" />}
          accent="teal"
        />
        <MetricCard
          title="Slot Scheduled"
          value={scheduled}
          subtitle="Evaluation timing set"
          icon={<Clock className="w-5 h-5" />}
          accent="amber"
        />
        <MetricCard
          title="Evaluated by Judges"
          value={evaluated}
          subtitle={`${evaluated}/${totalProjects} completed`}
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          accent="emerald"
        />
      </div>

      {/* Student Projects Evaluation Table */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-4">Student & School</th>
                <th className="py-3 px-4">Project Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Panel & Venue</th>
                <th className="py-3 px-4">Evaluation Slot</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-ncsc-paper/70">
                  <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal whitespace-nowrap">
                    {s.participantId}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800">{s.fullName}</p>
                    <p className="text-[11px] text-slate-500">{s.school}</p>
                  </td>
                  <td className="py-3 px-4 max-w-xs font-medium text-slate-800 truncate" title={s.project?.title}>
                    {s.project?.title || 'No project title'}
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{s.project?.category || 'General'}</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                    {s.project?.panel?.name ? (
                      <span className="font-semibold text-slate-800">{s.project.panel.name}</span>
                    ) : (
                      <span className="text-slate-400 italic">Unallocated</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-ncsc-teal font-medium whitespace-nowrap">
                    {s.project?.slotTime || 'To be scheduled'}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusBadge
                      status={
                        s.project?.evaluations && s.project.evaluations.length > 0 ? 'Evaluated' : 'Pending Judging'
                      }
                      size="sm"
                    />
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
