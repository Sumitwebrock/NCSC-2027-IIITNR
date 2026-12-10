import React, { useState } from 'react';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { AlertTriangle } from 'lucide-react';

export const RegDeskDuplicateCheck = () => {
  const { addToast } = useNotifications();
  const [fullName, setFullName] = useState('Aarav Patel');
  const [dateOfBirth, setDateOfBirth] = useState('2009-05-10');
  const [school, setSchool] = useState('Delhi Public School, Raipur');
  const [stateId, setStateId] = useState('');
  const [existingRecord, setExistingRecord] = useState(null);
  const [matchReason, setMatchReason] = useState('');
  const [searched, setSearched] = useState(false);

  const handleRunCheck = async () => {
    try {
      const states = await api.listStatesAndMentors();
      const cg = states.states.find((s) => s.code === 'CG') || states.states[0];
      const sid = stateId || cg.id;

      const res = await api.checkDuplicate({
        fullName,
        dateOfBirth,
        school,
        stateId: sid
      });

      setSearched(true);
      if (res.isDuplicate) {
        setExistingRecord(res.existingRecord);
        setMatchReason(res.matchReason);
      } else {
        setExistingRecord(null);
        setMatchReason('No duplicate records detected.');
      }
    } catch (err) {
      addToast('error', 'Check Failed', err.message);
    }
  };

  const handleUseExisting = () => {
    addToast(
      'success',
      'Existing Record Linked',
      `Linking to ${existingRecord?.participantId}. New ID generation blocked.`
    );
  };

  const handleConfirmNew = () => {
    addToast('info', 'Confirmed Distinct Participant', 'Authorized as non-duplicate. Proceeding to ID generation.');
  };

  const handleEscalateAdmin = () => {
    addToast(
      'warning',
      'Escalated to Super Admin',
      'Duplicate dispute submitted to Admin queue for manual resolution.'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Duplicate Participant Verification Engine
        </h1>
        <p className="text-xs text-slate-500">Side-by-side reconciliation of suspected duplicate registrations</p>
      </div>

      {/* Input Test Form */}
      <div className="glass rounded-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Candidate Entry for Duplicate Inspection</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Student Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Affiliated School</label>
            <input
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            />
          </div>
        </div>

        <button
          onClick={handleRunCheck}
          className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-5 py-2 rounded-full text-xs transition-colors"
        >
          Compare Against National Database
        </button>
      </div>

      {/* Side-by-Side Comparison */}
      {searched && (
        <div className="glass rounded-card p-6 space-y-6">
          <div className="flex items-center gap-2 text-rose-700 font-semibold text-sm bg-rose-50 border border-rose-200 p-3 rounded-xl">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>Match Result: {matchReason}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Existing Database Record */}
            <div className="p-4 rounded-2xl bg-ncsc-paper border border-black/[0.07] space-y-3 text-xs">
              <span className="font-semibold text-[11px] text-ncsc-teal">Existing Verified Record in Database</span>
              {existingRecord ? (
                <div className="space-y-2">
                  <div>
                    <span className="text-slate-400 block">Participant ID:</span>{' '}
                    <strong className="font-mono text-ncsc-navy text-sm">{existingRecord.participantId}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Full Name:</span>{' '}
                    <strong className="text-slate-900">{existingRecord.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">School:</span> <span>{existingRecord.school}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Date of Birth:</span>{' '}
                    <span>{new Date(existingRecord.dateOfBirth).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Guardian Phone:</span>{' '}
                    <span>{existingRecord.guardianPhone}</span>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 italic">No existing record matches this candidate.</p>
              )}
            </div>

            {/* Candidate Entry */}
            <div className="p-4 rounded-2xl bg-blue-50/50 border border-transparent space-y-3 text-xs">
              <span className="font-semibold text-[11px] text-blue-800">Incoming Desk Entry</span>
              <div className="space-y-2">
                <div>
                  <span className="text-slate-400 block">Participant ID:</span>{' '}
                  <span className="italic text-slate-400">Unissued (Pending duplicate check)</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Full Name:</span>{' '}
                  <strong className="text-slate-900">{fullName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">School:</span> <span>{school}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Date of Birth:</span> <span>{dateOfBirth}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Three Conflict Actions */}
          <div className="pt-2 border-t border-black/[0.04] flex flex-wrap gap-3 justify-end">
            <button
              onClick={handleEscalateAdmin}
              className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-xs"
            >
              Escalate Dispute to Admin
            </button>
            <button
              onClick={handleConfirmNew}
              className="px-4 py-2 rounded-xl border border-black/10 hover:bg-ncsc-paper text-slate-700 font-semibold text-xs"
            >
              Not a Duplicate (Confirm Distinct)
            </button>
            <button
              onClick={handleUseExisting}
              disabled={!existingRecord}
              className="px-5 py-2 rounded-full bg-ncsc-sun hover:brightness-95 disabled:opacity-40 text-ncsc-ink font-semibold text-xs"
            >
              Use Existing Record & Clear Desk
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
