import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ArrowLeft } from 'lucide-react';

export const MentorStudentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getMyStudents();
        const found = res.students.find((s) => s.id === id);
        setStudent(found || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading student record...</div>;
  if (!student) return <div className="py-20 text-center text-xs text-slate-500">Student not found</div>;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/mentor/students')}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to State Roster
      </button>

      {/* Header Banner */}
      <div className="glass rounded-card p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-ncsc-sun flex items-center justify-center font-semibold text-2xl text-ncsc-ink">
            {student.fullName.charAt(0)}
          </div>
          <div>
            <span className="font-mono text-xs font-semibold text-ncsc-teal">{student.participantId}</span>
            <h1 className="font-serif font-semibold text-xl text-slate-900">{student.fullName}</h1>
            <p className="text-xs text-slate-500">
              {student.studentClass} · {student.school}
            </p>
          </div>
        </div>
        <StatusBadge status={student.checkedInAt ? 'Checked In' : student.registrationStatus} />
      </div>

      {/* Lifecycle Timeline */}
      <div className="glass rounded-card p-6 space-y-4">
        <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Participant Onboarding Timeline</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-full bg-ncsc-mint-soft border border-transparent">
            <span className="text-[11px] text-emerald-700 font-semibold block">Step 1</span>
            <p className="font-semibold text-emerald-950 mt-1">Pre-Registered</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">By State Mentor</p>
          </div>
          <div
            className={`p-3 rounded-xl border ${student.idIssued ? 'bg-ncsc-mint-soft border-transparent text-emerald-950' : 'bg-ncsc-paper border-black/[0.07] text-slate-400'}`}
          >
            <span className="text-[11px] font-semibold block">Step 2</span>
            <p className="font-semibold mt-1">Verified & ID Issued</p>
            <p className="text-[11px] mt-0.5">{student.idIssued ? 'Cleared at Desk' : 'Pending Verification'}</p>
          </div>
          <div
            className={`p-3 rounded-xl border ${student.checkedInAt ? 'bg-ncsc-mint-soft border-transparent text-emerald-950' : 'bg-ncsc-paper border-black/[0.07] text-slate-400'}`}
          >
            <span className="text-[11px] font-semibold block">Step 3</span>
            <p className="font-semibold mt-1">Physical Check-In</p>
            <p className="text-[11px] mt-0.5">
              {student.checkedInAt ? `Done by ${student.checkedInBy}` : 'Pending Arrival'}
            </p>
          </div>
          <div
            className={`p-3 rounded-xl border ${student.project?.panelId ? 'bg-ncsc-mint-soft border-transparent text-emerald-950' : 'bg-ncsc-paper border-black/[0.07] text-slate-400'}`}
          >
            <span className="text-[11px] font-semibold block">Step 4</span>
            <p className="font-semibold mt-1">Evaluation Scheduled</p>
            <p className="text-[11px] mt-0.5">{student.project?.slotTime || 'To be scheduled'}</p>
          </div>
        </div>
      </div>

      {/* Project & Residential Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-card p-6 space-y-3 text-xs">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Project Exhibit Information</h3>
          <div>
            <span className="text-slate-400">Title:</span>{' '}
            <strong className="text-slate-900 block text-sm mt-0.5">{student.project?.title || '—'}</strong>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/[0.04]">
            <div>
              <span className="text-slate-400 block">Category:</span>{' '}
              <span className="font-semibold text-slate-800">{student.project?.category || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Guide Teacher:</span>{' '}
              <span className="font-semibold text-slate-800">{student.project?.guideTeacher || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Team Size:</span>{' '}
              <span className="font-semibold text-slate-800">{student.project?.teamSize || 1} Member(s)</span>
            </div>
            <div>
              <span className="text-slate-400 block">Evaluation Panel:</span>{' '}
              <span className="font-semibold text-ncsc-teal">{student.project?.panel?.name || 'Unassigned'}</span>
            </div>
          </div>
        </div>

        <div className="glass rounded-card p-6 space-y-3 text-xs">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Residential & Logistics</h3>
          <div className="grid grid-cols-2 gap-3 text-slate-600">
            <div>
              <span className="text-slate-400 block">Hostel Block:</span>{' '}
              <span className="font-semibold text-slate-900">{student.hostelBlock || 'Unallocated'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Room Number:</span>{' '}
              <span className="font-semibold text-slate-900">{student.hostelRoom || 'At Desk'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">T-Shirt Size:</span>{' '}
              <span className="font-semibold text-slate-900">{student.tshirtSize}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Guardian Phone:</span>{' '}
              <span className="font-semibold text-slate-900">{student.guardianPhone}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Special Requests:</span>{' '}
              <span className="font-semibold text-slate-900">{student.accommodation || 'None'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
