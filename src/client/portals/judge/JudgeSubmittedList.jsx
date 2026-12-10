import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { Shield } from 'lucide-react';

export const JudgeSubmittedList = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);
  const [selectedEvalId, setSelectedEvalId] = useState('');
  const [correctionReason, setCorrectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useNotifications();

  const loadData = async () => {
    try {
      const res = await api.getAssignedProjects();
      const submitted = res.projects.filter(
        (p) =>
          p.evaluations &&
          p.evaluations.some(
            (e) => e.status === 'SUBMITTED' || e.status === 'LOCKED' || e.status === 'CORRECTION_REQUESTED'
          )
      );
      setProjects(submitted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCorrection = (evalId) => {
    setSelectedEvalId(evalId);
    setCorrectionReason('');
    setCorrectionModalOpen(true);
  };

  const handleSendCorrectionRequest = async (e) => {
    e.preventDefault();
    if (!selectedEvalId || !correctionReason.trim()) return;

    setSubmitting(true);
    try {
      await api.requestScoreCorrection({
        evaluationId: selectedEvalId,
        reason: correctionReason
      });
      addToast('info', 'Correction Requested', 'Dispatched to Super Admin approval queue.');
      setCorrectionModalOpen(false);
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Submitted & Locked Evaluations
        </h1>
        <p className="text-xs text-slate-500">Official log of completed and locked evaluations for your panel</p>
      </div>

      {/* Audit Banner */}
      <div className="bg-ncsc-sun-soft border border-transparent text-amber-900 rounded-2xl p-4 flex items-start gap-3 text-xs">
        <Shield className="w-4 h-4 text-ncsc-amber shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Tamper-Proof Audit Guarantee:</strong> Submitted evaluations are locked immediately upon completion.
          Any modification requires a formal correction request approved by the Super Administrator and is permanently
          noted in the system audit trail.
        </p>
      </div>

      {/* Submitted Table */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-4">Project Title</th>
                <th className="py-3 px-4">Author & State</th>
                <th className="py-3 px-4">Locked Score</th>
                <th className="py-3 px-4">Lock Timestamp</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading submitted evaluations...
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No evaluations submitted yet.
                  </td>
                </tr>
              ) : (
                projects.map((p) => {
                  const ev = p.evaluations[0];
                  return (
                    <tr key={p.id} className="hover:bg-ncsc-paper/70">
                      <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal">{p.student?.participantId}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900 max-w-xs truncate" title={p.title}>
                        {p.title}
                      </td>
                      <td className="py-3 px-4">
                        {p.student?.fullName} ({p.student?.state?.code})
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal text-sm">
                        {ev?.totalScore} <span className="text-xs text-slate-400">/ 50</span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {new Date(ev?.submittedAt || Date.now()).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={ev?.status || 'LOCKED'} size="sm" />
                      </td>
                      <td className="py-3 px-4 text-right">
                        {ev?.status !== 'CORRECTION_REQUESTED' ? (
                          <button
                            onClick={() => handleOpenCorrection(ev?.id)}
                            className="text-amber-700 hover:text-amber-900 font-semibold text-xs border border-amber-300 hover:bg-amber-50 px-2.5 py-1 rounded-lg"
                          >
                            Request Correction
                          </button>
                        ) : (
                          <span className="text-amber-600 text-[11px] italic font-medium">Pending Admin Review</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Correction Request Modal */}
      {correctionModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-black/[0.04] pb-3">
              <h3 className="font-serif font-semibold text-base text-ncsc-navy">Request Score Correction</h3>
              <button onClick={() => setCorrectionModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleSendCorrectionRequest} className="space-y-3.5 text-xs">
              <div className="bg-ncsc-sky-soft border border-transparent text-blue-900 p-3 rounded-full">
                Please provide detailed justification. Once approved by the Super Administrator, the evaluation score
                will be unlocked for revision.
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mandatory Justification Reason *</label>
                <textarea
                  rows={4}
                  placeholder="e.g. Discrepancy observed in criterion 3 during joint panel review; model prototype calibration verified post-viva..."
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCorrectionModalOpen(false)}
                  className="flex-1 py-2 rounded-xl border border-black/[0.07] text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold hover:brightness-95 transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Dispatch Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
