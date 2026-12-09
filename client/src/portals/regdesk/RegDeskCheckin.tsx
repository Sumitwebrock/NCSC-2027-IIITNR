import { LoginSlipModal } from '../../components/common/UserManagementTools';
import React, { useState } from 'react';
import { api } from '../../services/api';
import { Student } from '../../types';
import { QRScannerModal } from '../../components/qr/QRScannerModal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { QrCode, CheckCircle2, User, Building, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

export const RegDeskCheckin: React.FC = () => {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [manualId, setManualId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [scannedStudent, setScannedStudent] = useState<Student | null>(null);
  const [recentCheckins, setRecentCheckins] = useState<any[]>([]);
  const [loginSlip, setLoginSlip] = useState<{ username: string; password: string } | null>(null);
  const [reissuing, setReissuing] = useState(false);

  const reissueLogin = async () => {
    if (!scannedStudent) return;
    if (!window.confirm(`Issue a NEW password for ${scannedStudent.fullName}? The old one will stop working.`)) return;
    setReissuing(true);
    try {
      const res = await api.reissueStudentLogin(scannedStudent.participantId);
      setLoginSlip(res.loginSlip);
    } catch (err: any) {
      addToast('error', 'Could not issue login', err.message);
    } finally {
      setReissuing(false);
    }
  };
  const { addToast } = useNotifications();

  const handleProcessScan = async (code: string) => {
    setVerifying(true);
    try {
      let qrToken = '';
      let participantId = code;

      // Check if scanned code is JSON payload from digital ID
      try {
        const parsed = JSON.parse(code);
        if (parsed.token) qrToken = parsed.token;
        if (parsed.participantId) participantId = parsed.participantId;
      } catch (e) {
        // Plain string ID or token
      }

      const res = await api.checkIn({ qrToken, participantId });
      setScannedStudent(res.student);

      if (res.alreadyCheckedIn) {
        addToast('info', 'Already Checked In', res.message);
      } else {
        addToast('success', 'Check-In Complete', `Welcome ${res.student.fullName} (${res.student.participantId})`);
        confetti({ particleCount: 100, spread: 70 });
        setRecentCheckins((prev) => [res.student, ...prev].slice(0, 8));
        if (res.loginSlip) setLoginSlip(res.loginSlip);
      }
    } catch (err: any) {
      addToast('error', 'Verification Failed', err.message || 'Participant not found');
    } finally {
      setVerifying(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    handleProcessScan(manualId.trim());
    setManualId('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Participant Check-In Station</h1>
        <p className="text-xs text-slate-500">Scan digital QR lanyards or verify by Participant ID</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scanner Control & Manual Input */}
        <div className="lg:col-span-1 glass rounded-card p-6 space-y-4">
          <button
            onClick={() => setScannerOpen(true)}
            className="w-full flex items-center justify-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-3 rounded-xl text-xs shadow-md transition-colors"
          >
            <QrCode className="w-5 h-5" /> Open Camera QR Scanner
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-black/[0.07]" />
            <span className="flex-shrink mx-3 text-slate-400 text-[11px]">Or Manual Entry</span>
            <div className="flex-grow border-t border-black/[0.07]" />
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Enter Participant ID</label>
              <input
                type="text"
                placeholder="e.g. NCSC-CG-0142"
                value={manualId}
                onChange={(e) => setManualId(e.target.value.toUpperCase())}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 font-mono text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              />
            </div>
            <button
              type="submit"
              disabled={verifying}
              className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-xs transition-colors"
            >
              {verifying ? 'Verifying...' : 'Verify & Check In'}
            </button>
          </form>
        </div>

        {/* Verification Result Card */}
        <div className="lg:col-span-2 glass rounded-card p-6 flex flex-col justify-center">
          {scannedStudent ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start border-b border-black/[0.04] pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
                    {scannedStudent.participantId}
                  </span>
                  <h2 className="font-serif font-semibold text-xl text-slate-900 mt-1">
                    {scannedStudent.fullName}
                  </h2>
                  <p className="text-xs text-slate-500">{scannedStudent.studentClass} · {scannedStudent.school}</p>
                </div>
                <StatusBadge status="Checked In" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-ncsc-paper rounded-full border border-black/[0.04]">
                  <span className="text-slate-400 block text-[11px]">State Contingent</span>
                  <span className="font-semibold text-slate-800">{scannedStudent.state?.name} ({scannedStudent.state?.code})</span>
                </div>
                <div className="p-3 bg-ncsc-paper rounded-full border border-black/[0.04]">
                  <span className="text-slate-400 block text-[11px]">Hostel & Room</span>
                  <span className="font-semibold text-ncsc-teal">{scannedStudent.hostelBlock || 'Mahanadi Hostel'} · {scannedStudent.hostelRoom || 'Room 101'}</span>
                </div>
                <div className="p-3 bg-ncsc-paper rounded-full border border-black/[0.04]">
                  <span className="text-slate-400 block text-[11px]">T-Shirt Size</span>
                  <span className="font-semibold text-slate-800">{scannedStudent.tshirtSize}</span>
                </div>
              </div>

              <div className="bg-ncsc-mint-soft border border-transparent rounded-xl p-3 text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Verified Participant cleared for campus entry and hostel key distribution.</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 space-y-2 text-slate-400">
              <QrCode className="w-12 h-12 mx-auto stroke-1 text-slate-300" />
              <p className="font-semibold text-slate-600 text-sm">Awaiting Scanner Input</p>
              <p className="text-xs">Scan a QR badge or enter Participant ID to check in student.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Check-Ins Stream */}
      {recentCheckins.length > 0 && (
        <div className="glass rounded-card p-5 space-y-3">
          <h3 className="font-serif font-semibold text-sm text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-ncsc-teal" /> Recent Arrivals at this Desk
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {recentCheckins.map((s, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-ncsc-paper border border-black/[0.04] text-xs">
                <p className="font-mono font-semibold text-ncsc-teal">{s.participantId}</p>
                <p className="font-semibold text-slate-800 truncate">{s.fullName}</p>
                <p className="text-[11px] text-slate-500">{s.state?.name || 'State'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleProcessScan}
      />
      {loginSlip && scannedStudent && (
        <LoginSlipModal slip={loginSlip} studentName={scannedStudent.fullName} onClose={() => setLoginSlip(null)} />
      )}
      {scannedStudent && (
        <div className="text-xs">
          <button onClick={reissueLogin} disabled={reissuing} className="text-ncsc-teal font-semibold hover:underline">
            {reissuing ? 'Issuing…' : `Lost login slip? Issue a new app password for ${scannedStudent.participantId}`}
          </button>
        </div>
      )}
    </div>
  );
};
