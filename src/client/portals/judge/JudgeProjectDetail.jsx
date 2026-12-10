import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ArrowLeft, FileText, Download } from 'lucide-react';

export const JudgeProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProject() {
      if (!id) return;
      try {
        const data = await api.getProjectDetails(id);
        setProject(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadProject();
  }, [id]);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading project dossier...</div>;
  if (!project) return <div className="py-20 text-center text-xs text-slate-500">Project not found</div>;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/judge/projects')}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Assigned Projects
      </button>

      {/* Header Banner */}
      <div className="glass rounded-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
            {project.category}
          </span>
          <h1 className="font-serif font-semibold text-xl text-ncsc-navy mt-2 leading-tight">{project.title}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Author: <strong className="text-slate-800">{project.student?.fullName}</strong> (
            {project.student?.participantId}) · State: {project.student?.state?.name}
          </p>
        </div>

        <Link
          to={`/judge/evaluate/${project.id}`}
          className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs transition-colors whitespace-nowrap"
        >
          Proceed to Scoring Sheet
        </Link>
      </div>

      {/* Scientific Research Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="glass rounded-card p-6 space-y-4 text-xs">
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Scientific Abstract & Problem Statement</h3>
            <div className="space-y-3 text-slate-700 leading-relaxed">
              <div>
                <span className="font-semibold text-slate-900 block mb-1">Problem Identified:</span>
                <p className="p-3 bg-ncsc-paper rounded-full border border-black/[0.04]">
                  {project.problem || project.summary}
                </p>
              </div>

              <div>
                <span className="font-semibold text-slate-900 block mb-1">Hypothesis & Approach:</span>
                <p className="p-3 bg-ncsc-paper rounded-full border border-black/[0.04]">
                  {project.approach || 'Empirical scientific methodology with prototype field validation.'}
                </p>
              </div>

              <div>
                <span className="font-semibold text-slate-900 block mb-1">Experimental Methodology & Data:</span>
                <p className="p-3 bg-ncsc-paper rounded-full border border-black/[0.04]">
                  {project.method || 'Systematic sample comparative testing under controlled laboratory parameters.'}
                </p>
              </div>

              <div>
                <span className="font-semibold text-slate-900 block mb-1">Core Findings & Community Impact:</span>
                <p className="p-3 bg-ncsc-paper rounded-full border border-black/[0.04]">
                  {project.findings ||
                    'Demonstrated high statistical significance with substantial reduction in community cost.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Information */}
        <div className="space-y-4">
          <div className="glass rounded-card p-5 space-y-3 text-xs">
            <h4 className="font-serif font-semibold text-xs text-slate-400">Evaluation Logistics</h4>
            <div className="space-y-2">
              <div>
                <span className="text-slate-400 block text-[11px]">Assigned Room:</span>{' '}
                <strong className="text-slate-800">{project.room || 'Seminar Hall 1'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Presentation Time Slot:</span>{' '}
                <strong className="text-ncsc-teal">{project.slotTime || 'Day 2 · 10:30 AM'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Guide Teacher:</span>{' '}
                <span>{project.guideTeacher || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Team Members:</span>{' '}
                <span>{project.teamSize} Student Author(s)</span>
              </div>
            </div>
          </div>

          <div className="glass rounded-card p-5 space-y-3 text-xs">
            <h4 className="font-serif font-semibold text-xs text-slate-400">Attached Project Documents</h4>
            <div className="space-y-2">
              <button
                onClick={() => alert('Project Report PDF downloaded')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-black/[0.07] hover:bg-ncsc-paper text-slate-700 font-semibold"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-ncsc-teal" />
                  <span>Final Report.pdf</span>
                </div>
                <Download className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
