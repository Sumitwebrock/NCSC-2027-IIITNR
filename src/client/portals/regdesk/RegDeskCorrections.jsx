import React, { useState } from 'react';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Edit3 } from 'lucide-react';

export const RegDeskCorrections = () => {
  const { addToast } = useNotifications();
  const [studentId, setStudentId] = useState('');
  const [participantId, setParticipantId] = useState('NCSC-CG-0142');
  const [field, setField] = useState('dateOfBirth');
  const [currentValue, setCurrentValue] = useState('2009-05-10');
  const [correctedValue, setCorrectedValue] = useState('2009-06-15');
  const [reason, setReason] = useState('Aadhar card certificate verification proof discrepancy');
  const [submitting, setSubmitting] = useState(false);

  const [recentCorrections, setRecentCorrections] = useState([
    {
      id: '1',
      participantId: 'NCSC-OD-0021',
      field: 'tshirtSize',
      from: 'M',
      to: 'L',
      reason: 'Participant request at check-in',
      status: 'DONE',
      time: '10:45 AM'
    },
    {
      id: '2',
      participantId: 'NCSC-MH-0034',
      field: 'dateOfBirth',
      from: '2009-02-14',
      to: '2009-04-14',
      reason: 'Birth certificate correction',
      status: 'PENDING',
      time: '11:15 AM'
    },
    {
      id: '3',
      participantId: 'NCSC-UP-0056',
      field: 'school',
      from: 'DAV School',
      to: 'DAV Public School Sector 4',
      reason: 'Full institutional name correction',
      status: 'DONE',
      time: '11:40 AM'
    }
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Find student by participantId first if studentId not directly known
      const students = await api.searchParticipants({ q: participantId });
      const target = students[0];
      if (!target) {
        addToast('error', 'Participant Not Found', `No participant with ID ${participantId}`);
        setSubmitting(false);
        return;
      }

      const res = await api.submitCorrection({
        studentId: target.id,
        field,
        currentValue,
        correctedValue,
        reason
      });

      addToast(field === 'dateOfBirth' ? 'warning' : 'success', 'Correction Submitted', res.message);

      setRecentCorrections([
        {
          id: String(Date.now()),
          participantId,
          field,
          from: currentValue,
          to: correctedValue,
          reason,
          status: field === 'dateOfBirth' ? 'PENDING' : 'DONE',
          time: 'Just now'
        },
        ...recentCorrections
      ]);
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
          Participant Record Corrections
        </h1>
        <p className="text-xs text-slate-500">
          Modify participant data with audit trail. Sensitive fields (DOB, State) require Admin approval.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-1 glass rounded-card p-5 space-y-4 text-xs">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-ncsc-teal" /> Log Record Correction
          </h3>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Participant ID *</label>
            <input
              type="text"
              value={participantId}
              onChange={(e) => setParticipantId(e.target.value.toUpperCase())}
              placeholder="e.g. NCSC-CG-0142"
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 font-mono text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Field to Correct</label>
            <select
              value={field}
              onChange={(e) => setField(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
            >
              <option value="dateOfBirth">Date of Birth (Sensitive · Needs Admin Approval)</option>
              <option value="fullName">Full Name</option>
              <option value="school">School Affiliation</option>
              <option value="tshirtSize">T-Shirt Size (Direct)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Current Value</label>
              <input
                type="text"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Corrected Value</label>
              <input
                type="text"
                value={correctedValue}
                onChange={(e) => setCorrectedValue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Mandatory Reason / Verification Basis *</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Cite physical proof inspected (e.g. Aadhar Card, School Headmaster Letter)..."
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              required
            />
          </div>

          <div className="p-2.5 rounded-xl bg-ncsc-paper border border-black/[0.04] text-[11px] text-slate-500">
            <strong>Audit Guarantee:</strong> Every amendment is permanently stored in the audit log with your desk
            operator identity, IP, and timestamp.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-xs transition-colors"
          >
            {submitting ? 'Logging...' : 'Submit & Audit Record'}
          </button>
        </form>

        {/* Correction Audit Log Table */}
        <div className="lg:col-span-2 glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Recent Desk Correction Requests</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Participant</th>
                  <th className="py-2.5 px-3">Field</th>
                  <th className="py-2.5 px-3">Old → New</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {recentCorrections.map((c) => (
                  <tr key={c.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-2.5 px-3 font-mono font-semibold text-ncsc-teal">{c.participantId}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{c.field}</td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <span className="line-through text-slate-400 mr-1">{c.from}</span>
                      <strong className="text-emerald-700">{c.to}</strong>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate" title={c.reason}>
                      {c.reason}
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={c.status === 'DONE' ? 'Applied' : 'Needs Admin'} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
