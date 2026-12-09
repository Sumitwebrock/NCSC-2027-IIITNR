import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { Award, Sparkles, MapPin, Users, CheckCircle2, RefreshCw } from 'lucide-react';

export const SuperAdminPanels: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [allocating, setAllocating] = useState(false);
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

  const handleAutoAllocate = async () => {
    setAllocating(true);
    try {
      const res = await api.autoAllocatePanels();
      addToast('success', 'Auto-Allocation Complete', res.message);
      loadData();
    } catch (err: any) {
      addToast('error', 'Error', err.message);
    } finally {
      setAllocating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Evaluation Panels & Allocation</h1>
          <p className="text-xs text-slate-500">
            Configure judging committees, scoring rubrics, and auto-allocate student projects
          </p>
        </div>
        <button
          onClick={handleAutoAllocate}
          disabled={allocating}
          className="flex items-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          {allocating ? 'Allocating Projects...' : 'Auto-Allocate Unassigned Projects'}
        </button>
      </div>

      {/* Panels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.panelProgress?.map((p: any) => (
          <div key={p.id} className="glass rounded-card p-5 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[11px] font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
                {p.category}
              </span>
              <span className="text-xs font-mono font-semibold text-slate-500">{p.percentage}% Done</span>
            </div>

            <h3 className="font-serif font-semibold text-base text-ncsc-navy">{p.name}</h3>

            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Allocated Projects:</span>
                <strong className="text-slate-900">{p.totalProjects}</strong>
              </div>
              <div className="flex justify-between">
                <span>Evaluated & Locked:</span>
                <strong className="text-emerald-700">{p.evaluatedProjects}</strong>
              </div>
            </div>

            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-ncsc-sun h-full rounded-full transition-all" style={{ width: `${p.percentage}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Standard 5 Scoring Criteria Config */}
      <div className="glass rounded-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Evaluation Scoring Rubric (Total: 50 Marks)</h3>
            <p className="text-xs text-slate-500">Standardized 5-dimension evaluation criteria across all panels</p>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-ncsc-mint-soft px-3 py-1 rounded-full border border-transparent">
            Active Rubric
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          {[
            { name: 'Scientific Approach & Methodology', max: 10 },
            { name: 'Originality, Creativity & Novelty', max: 10 },
            { name: 'Data Collection & Experimental Validation', max: 10 },
            { name: 'Presentation & Viva Communication', max: 10 },
            { name: 'Relevance to Societal Needs & Theme', max: 10 }
          ].map((c, idx) => (
            <div key={idx} className="p-3 rounded-full bg-ncsc-paper border border-black/[0.07] space-y-1">
              <span className="text-[11px] font-semibold text-ncsc-teal">Criterion {idx + 1}</span>
              <p className="font-semibold text-slate-800 leading-tight">{c.name}</p>
              <p className="font-mono font-semibold text-slate-500 pt-1">Max: {c.max} Marks</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
