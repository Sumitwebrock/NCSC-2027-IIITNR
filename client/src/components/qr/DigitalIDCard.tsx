import React, { useRef } from 'react';
import { Student } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Download, ShieldCheck, CheckCircle2, Building, User } from 'lucide-react';

interface DigitalIDCardProps {
  student: Student;
  qrDataUrl: string;
}

export const DigitalIDCard: React.FC<DigitalIDCardProps> = ({ student, qrDataUrl }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center">
      {/* Printable ID Card Container */}
      <div
        ref={cardRef}
        className="w-full max-w-sm glass rounded-2xl shadow-xl overflow-hidden text-slate-800 relative print:shadow-none print:border-none"
      >
        {/* Navy Header with Institutional Ribbon */}
        <div className="bg-ncsc-sun p-4 text-ncsc-ink relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-ncsc-sun flex items-center justify-center font-serif font-black text-ncsc-ink text-base">
                N
              </div>
              <div>
                <h3 className="font-serif font-semibold text-xs leading-tight tracking-wide">
                  National Child Science Congress
                </h3>
                <p className="text-[11px] text-slate-300">Host: IIIT Naya Raipur</p>
              </div>
            </div>
            <div className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] px-2 py-0.5 rounded font-mono font-semibold">
              OFFICIAL ID
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 flex flex-col items-center text-center">
          {/* Avatar / Photo placeholder */}
          <div className="w-20 h-20 rounded-full bg-ncsc-sun flex items-center justify-center font-semibold text-2xl text-ncsc-ink">
            {student.fullName.charAt(0)}
          </div>

          <h2 className="mt-3 font-serif font-semibold text-lg text-ncsc-navy leading-tight">
            {student.fullName}
          </h2>

          <div className="mt-1 font-mono font-semibold text-sm bg-slate-100 border border-black/[0.07] px-3 py-1 rounded-full text-ncsc-teal">
            {student.participantId}
          </div>

          <div className="mt-2">
            <StatusBadge status={student.checkedInAt ? 'Checked In' : student.registrationStatus} />
          </div>

          {/* QR Code Container */}
          <div className="mt-4 p-2 bg-white rounded-full border-2 border-dashed border-black/10">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Participant QR Code" className="w-44 h-44 object-contain" />
            ) : (
              <div className="w-44 h-44 flex items-center justify-center text-xs text-slate-400">
                Generating QR...
              </div>
            )}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Show this QR code at registration desk and entry points
          </p>

          {/* Details Table */}
          <div className="mt-4 w-full bg-ncsc-paper rounded-xl p-3 border border-black/[0.04] text-left text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">State / UT:</span>
              <span className="font-semibold text-slate-800">{student.state?.name} ({student.state?.code})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Class & School:</span>
              <span className="font-semibold text-slate-800 text-right truncate max-w-[180px]" title={student.school}>
                {student.studentClass} · {student.school}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Hostel & Room:</span>
              <span className="font-semibold text-ncsc-teal">{student.hostelBlock || 'Unallocated'} · {student.hostelRoom || ''}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 px-4 py-2 text-[11px] text-slate-500 flex items-center justify-between border-t border-black/[0.07]">
          <span>Security Token: {student.qrToken.slice(0, 8)}...</span>
          <span className="text-emerald-700 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex gap-3 print:hidden">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink text-xs font-semibold px-4 py-2 rounded-full transition-colors"
        >
          <Download className="w-4 h-4" />
          Download / Print ID Card
        </button>
      </div>
    </div>
  );
};
