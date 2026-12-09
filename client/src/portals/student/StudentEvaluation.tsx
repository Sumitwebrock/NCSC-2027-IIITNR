import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Award, Clock, MapPin, CheckCircle, ShieldAlert, Lock, Star } from 'lucide-react';

export const StudentEvaluation: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStatus() {
      try {
        const res = await api.getStudentEvaluationStatus();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStatus();
  }, []);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading evaluation details...</div>;
  if (!data) return <div className="py-20 text-center text-xs text-slate-500">Evaluation details unavailable</div>;

  const steps = [
    { step: 1, label: 'Panel Allocated', desc: data.project.panelName },
    { step: 2, label: 'Slot Scheduled', desc: data.project.slotTime || 'Day 2 · 10:30 AM' },
    { step: 3, label: 'Technical Evaluation', desc: data.isEvaluated ? 'Evaluation Completed' : 'Pending Judging' },
    { step: 4, label: 'Results Published', desc: data.resultsPublished ? 'Official Scores Released' : 'Awaiting Super Admin Approval' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">My Project Evaluation</h2>
        <p className="text-xs text-slate-500">Live evaluation progress and panel allocation</p>
      </div>

      {/* Project Summary Card */}
      <div className="glass rounded-card p-5 space-y-3">
        <div className="flex justify-between items-start">
          <span className="text-[11px] font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
            {data.project.category}
          </span>
          <StatusBadge status={data.project.status} />
        </div>
        <h3 className="font-serif font-semibold text-base text-slate-900 leading-tight">
          {data.project.title}
        </h3>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/[0.04] text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Evaluation Panel:</span>
            <span className="font-semibold text-slate-800">{data.project.panelName}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Assigned Room:</span>
            <span className="font-semibold text-slate-800">{data.project.room || 'Seminar Hall 1'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Time Slot:</span>
            <span className="font-semibold text-ncsc-teal">{data.project.slotTime || 'Day 2 · 10:30 AM'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Presentation Duration:</span>
            <span className="font-semibold text-slate-800">10 mins + 5 mins Q&A</span>
          </div>
        </div>
      </div>

      {/* 4-Step Status Stepper */}
      <div className="glass rounded-card p-5">
        <h4 className="font-serif font-semibold text-xs text-slate-400 mb-4">
          Lifecycle Progress
        </h4>

        <div className="space-y-4">
          {steps.map((st) => {
            const isCompleted = data.currentStep >= st.step;
            const isCurrent = data.currentStep === st.step;

            return (
              <div key={st.step} className="flex items-start gap-3 relative">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-xs shrink-0 z-10 transition-colors ${
                    isCompleted
                      ? 'bg-ncsc-sun text-ncsc-ink '
                      : 'bg-slate-100 text-slate-400 border border-black/[0.07]'
                  }`}
                >
                  {isCompleted ? <CheckCircle className="w-4 h-4" /> : st.step}
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex justify-between items-baseline">
                    <h5 className={`font-semibold text-xs ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                      {st.label}
                    </h5>
                    {isCurrent && (
                      <span className="text-[11px] font-semibold text-ncsc-teal tracking-wide">
                        In Progress
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{st.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Score Visibility Policy Banner */}
      {!data.resultsPublished ? (
        <div className="bg-ncsc-paper border border-black/[0.07] rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-600">
          <Lock className="w-4 h-4 text-ncsc-navy shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Confidential Scoring Rule:</strong> Evaluation scores submitted by judges remain strictly confidential and locked until the Super Administrator officially reviews and publishes all national results.
          </p>
        </div>
      ) : (
        <div className="bg-ncsc-mint-soft border border-transparent rounded-2xl p-5">
          <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs mb-2">
            <Star className="w-4 h-4 text-ncsc-amber-light fill-ncsc-amber-light" />
            <span>Official Result Published</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-xs text-slate-600">Final Evaluated Score:</span>
            <span className="text-2xl font-semibold font-sans text-ncsc-teal">
              {data.result?.finalScore} <span className="text-xs text-slate-500">/ 50</span>
            </span>
          </div>
          <div className="flex justify-between items-baseline mt-1">
            <span className="text-xs text-slate-600">National Standing:</span>
            <span className="font-semibold text-sm text-ncsc-navy">{data.result?.grade || 'Gold Medal'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
