import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { ArrowLeft, Lock, Save, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export const JudgeScoreSubmit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useNotifications();
  const [project, setProject] = useState(null);
  const [panelProjects, setPanelProjects] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [scores, setScores] = useState({
    crit1: 8,
    crit2: 8,
    crit3: 7,
    crit4: 9,
    crit5: 8
  });
  const [remarks, setRemarks] = useState('');
  const [isLocked, setIsLocked] = useState(false);

  const criteriaList = [
    { key: 'crit1', title: 'Scientific approach' },
    { key: 'crit2', title: 'Originality and creativity' },
    { key: 'crit3', title: 'Method and data collection' },
    { key: 'crit4', title: 'Presentation and communication' },
    { key: 'crit5', title: 'Relevance to the theme' }
  ];

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      setLoading(true);
      setIsLocked(false);
      setRemarks('');
      try {
        const [p, assignedRes] = await Promise.all([api.getProjectDetails(id), api.getAssignedProjects()]);
        setProject(p);
        setPanelProjects(assignedRes.projects || []);
        setMetrics(assignedRes.metrics);
        if (p.evaluations && p.evaluations.length > 0) {
          const ev = p.evaluations[0];
          try {
            setScores(JSON.parse(ev.scoresJson));
          } catch (e) {}
          setRemarks(ev.remarks || '');
          if (ev.status === 'SUBMITTED' || ev.status === 'LOCKED') {
            setIsLocked(true);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const totalScore = Object.values(scores).reduce((a, b) => a + Number(b), 0);

  const handleScoreChange = (key, val) => {
    if (isLocked) return;
    setScores((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveDraft = async () => {
    if (!id) return;
    try {
      await api.saveDraftScores({ projectId: id, scores, remarks });
      addToast('info', 'Draft Saved', 'In-progress evaluation scores stored.');
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  const handleSubmitEvaluation = async () => {
    if (!id) return;
    if (
      !window.confirm(
        `Confirm submission of ${totalScore}/50? Scores lock after submission; changes need Super Admin authorization and are logged.`
      )
    ) {
      return;
    }

    setSubmitting(true);
    try {
      await api.submitEvaluation({ projectId: id, scores, remarks });
      setIsLocked(true);
      confetti({ particleCount: 100, spread: 70 });
      addToast('success', 'Evaluation Locked & Submitted', `Recorded total score: ${totalScore}/50`);
      navigate('/judge/submitted');
    } catch (err) {
      addToast('error', 'Submission Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading scoring rubric...</div>;
  if (!project) return <div className="py-20 text-center text-xs text-slate-500">Project record not found</div>;

  const pct = metrics?.totalAssigned > 0 ? Math.round((metrics.submitted / metrics.totalAssigned) * 100) : 0;

  return (
    <div className="space-y-4">
      <button
        onClick={() => navigate('/judge/projects')}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Assigned Projects
      </button>

      {/* Split Layout Matching Slide 42 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Assigned Projects Switcher + Progress */}
        <div className="lg:col-span-4 glass rounded-card p-4 space-y-4 h-fit">
          <div>
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Assigned projects</h3>
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>
                {metrics?.submitted || 0} of {metrics?.totalAssigned || panelProjects.length} submitted
              </span>
              <span className="font-semibold text-ncsc-teal">{pct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
              <div className="bg-ncsc-sun h-full rounded-full" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {panelProjects.map((p) => {
              const ev = p.evaluations && p.evaluations[0];
              const active = p.id === project.id;
              return (
                <Link
                  key={p.id}
                  to={`/judge/evaluate/${p.id}`}
                  className={`block p-3 rounded-xl border text-xs transition-all ${active ? 'border-ncsc-teal bg-teal-50/50 ' : 'border-black/[0.04] hover:bg-ncsc-paper'}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-semibold text-ncsc-teal text-[11px]">
                      {p.student?.participantId}
                    </span>
                    <StatusBadge status={ev?.status || 'Pending'} size="sm" />
                  </div>
                  <p className="font-semibold text-slate-800 mt-1 truncate">{p.title}</p>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Scoring Form */}
        <div className="lg:col-span-8 space-y-4">
          {/* Header Banner */}
          <div className="glass rounded-card p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-[11px] font-semibold text-ncsc-teal">
                {project.category} · {project.student?.participantId}
              </span>
              <h1 className="font-serif font-semibold text-lg text-ncsc-navy mt-0.5">{project.title}</h1>
              <p className="text-xs text-slate-500">
                Participant: <strong className="text-slate-800">{project.student?.fullName}</strong> ·{' '}
                {project.student?.state?.name}
              </p>
            </div>
            <Link
              to={`/judge/projects/${project.id}`}
              className="text-xs font-semibold border border-black/[0.07] hover:bg-ncsc-paper px-3 py-1.5 rounded-xl text-slate-700 shrink-0"
            >
              Project details
            </Link>
          </div>

          {isLocked && (
            <div className="bg-ncsc-sun-soft border border-transparent text-amber-900 rounded-xl p-3 flex items-center gap-2.5 text-xs">
              <Lock className="w-4 h-4 text-ncsc-amber shrink-0" />
              <span>
                Scores are locked after submission. Request correction from the Submitted tab if authorized revision is
                needed.
              </span>
            </div>
          )}

          {/* Scoring Matrix */}
          <div className="glass rounded-card p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-black/[0.04] pb-2">
              <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Scoring</h3>
              <span className="text-[11px] text-slate-400">Sample criteria · configured by Super Admin</span>
            </div>

            <div className="space-y-3">
              {criteriaList.map((crit) => {
                const currentVal = scores[crit.key] || 0;
                return (
                  <div
                    key={crit.key}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-slate-50 last:border-b-0"
                  >
                    <span className="text-xs font-semibold text-slate-800 sm:w-56">{crit.title}</span>
                    <div className="grid grid-cols-10 gap-1 flex-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <button
                          key={num}
                          type="button"
                          disabled={isLocked}
                          onClick={() => handleScoreChange(crit.key, num)}
                          className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            currentVal === num
                              ? 'bg-ncsc-sun text-ncsc-ink '
                              : 'bg-ncsc-paper hover:bg-slate-100 text-slate-600 border border-black/[0.07]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end items-baseline gap-2 pt-2 border-t border-black/[0.04]">
              <span className="text-xs text-slate-500 font-semibold">Total</span>
              <span className="text-2xl font-semibold text-ncsc-navy font-sans">
                {totalScore} <span className="text-xs text-slate-400 font-normal">/ 50</span>
              </span>
            </div>

            {/* Remarks */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-semibold text-slate-700">Remarks for the participant</label>
              <textarea
                rows={2}
                disabled={isLocked}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Clear hypothesis and good field data..."
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              />
            </div>

            {/* Action Buttons */}
            {!isLocked && (
              <div className="pt-3 border-t border-black/[0.04] flex flex-col sm:flex-row justify-between items-center gap-3">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Scores lock after submission; changes need authorization and are logged.
                </span>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="flex items-center gap-1 border border-black/10 hover:bg-ncsc-paper text-slate-700 font-semibold px-4 py-2 rounded-xl text-xs"
                  >
                    <Save className="w-3.5 h-3.5" /> Save draft
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitEvaluation}
                    className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Submit evaluation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
