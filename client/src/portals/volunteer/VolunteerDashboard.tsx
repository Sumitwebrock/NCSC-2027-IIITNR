import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { QRScannerModal } from '../../components/qr/QRScannerModal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { QrCode, CheckCircle2, AlertTriangle, XCircle, Calendar, Clock, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export const VolunteerDashboard: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('AUTO');
  const [manualInput, setManualInput] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [scanResult, setScanResult] = useState<{
    status: 'SUCCESS' | 'WARNING' | 'ERROR';
    title: string;
    message: string;
    student?: any;
    registration?: any;
  } | null>(null);
  const { addToast } = useNotifications();

  const loadData = async () => {
    try {
      const data = await api.getVolunteerOverview();
      setEvents(data.events || []);
      setRecentScans(data.recentScans || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerifyCode = async (code: string) => {
    if (!code.trim()) return;
    setVerifying(true);
    setScanResult(null);

    try {
      // If volunteer picked a specific event door AND entered a plain Participant ID (e.g. NCSC-CG-0142)
      const trimmed = code.trim();
      const isJson = trimmed.startsWith('{');

      if (selectedEventId !== 'AUTO' && !isJson) {
        const res = await api.checkInVolunteerEventEntry({
          eventId: selectedEventId,
          participantId: trimmed
        });

        setScanResult({
          status: res.alreadyScanned ? 'WARNING' : 'SUCCESS',
          title: res.alreadyScanned ? 'Pass Already Scanned' : 'Event Entry Approved',
          message: res.message,
          student: res.registration?.student,
          registration: res.registration
        });

        if (!res.alreadyScanned) {
          confetti({ particleCount: 90, spread: 60 });
          addToast('success', 'Entry Verified', res.message);
        } else {
          addToast('warning', 'Duplicate Scan', res.message);
        }
      } else {
        // Auto-detect Event Pass QR or Student Digital ID QR
        const res = await api.verifyVolunteerQR(trimmed);
        setScanResult({
          status: res.alreadyScanned ? 'WARNING' : 'SUCCESS',
          title:
            res.scanType === 'EVENT_ENTRY'
              ? res.alreadyScanned
                ? 'Pass Already Scanned'
                : 'Event Entry Approved'
              : 'Valid Participant ID Verified',
          message: res.message,
          student: res.student,
          registration: res.registration
        });

        if (!res.alreadyScanned) {
          confetti({ particleCount: 70, spread: 50 });
          addToast('success', 'Verified', res.message);
        }
      }

      loadData();
    } catch (err: any) {
      setScanResult({
        status: 'ERROR',
        title: 'Verification Failed',
        message: err.message || 'Unrecognized or unauthorized QR / Participant ID'
      });
      addToast('error', 'Verification Denied', err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    handleVerifyCode(manualInput);
    setManualInput('');
  };

  const selectedEventObj = events.find((e) => e.id === selectedEventId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="font-semibold text-2xl text-ncsc-navy">Volunteer QR Check-In & Entry</h1>
          <p className="text-xs text-slate-500">
            Scan student Event Passes for workshop entry or verify Digital ID cards
          </p>
        </div>
        <Link
          to="/volunteer/events"
          className="text-xs font-semibold text-ncsc-teal hover:underline flex items-center gap-1"
        >
          View Event Rosters <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Scanner & Selector Card */}
        <div className="lg:col-span-5 glass rounded-2xl p-5 border-slate-200/80 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Verification Mode / Event Door
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm bg-white font-medium text-slate-800 focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            >
              <option value="AUTO">Auto-Detect (Any Event Pass QR or ID Card QR)</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  Event Door: {ev.title} ({ev.attendedCount}/{ev.registeredCount} attended)
                </option>
              ))}
            </select>
          </div>

          {selectedEventObj && (
            <div className="p-3 rounded-xl bg-ncsc-surface border border-slate-200/70 text-xs space-y-1">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>{selectedEventObj.venue}</span>
                <span className="text-ncsc-teal">
                  {selectedEventObj.attendedCount} / {selectedEventObj.registeredCount} Checked In
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {selectedEventObj.date} · {selectedEventObj.startTime}–{selectedEventObj.endTime}
              </p>
            </div>
          )}

          {/* Camera Scan Button */}
          <button
            onClick={() => setScannerOpen(true)}
            className="w-full flex items-center justify-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-3.5 rounded-xl text-xs transition-colors"
          >
            <QrCode className="w-5 h-5" /> Open Camera QR Scanner
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-black/[0.07]" />
            <span className="flex-shrink mx-3 text-slate-400 text-[11px]">Or Manual ID Entry</span>
            <div className="flex-grow border-t border-black/[0.07]" />
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
            <input
              type="text"
              placeholder="Enter Participant ID (e.g. NCSC-CG-0142) or Pass Token"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 font-mono text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            />
            <button
              type="submit"
              disabled={verifying}
              className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-xs transition-colors"
            >
              {verifying ? 'Verifying...' : 'Verify & Admit Participant'}
            </button>
          </form>
        </div>

        {/* Right Result Display Card */}
        <div className="lg:col-span-7 glass rounded-2xl p-6 border-slate-200/80 flex flex-col justify-center">
          {scanResult ? (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  scanResult.status === 'SUCCESS'
                    ? 'bg-ncsc-mint-soft border-transparent text-emerald-900'
                    : scanResult.status === 'WARNING'
                    ? 'bg-ncsc-sun-soft border-transparent text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {scanResult.status === 'SUCCESS' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                ) : scanResult.status === 'WARNING' ? (
                  <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                )}
                <div>
                  <h3 className="font-semibold text-sm">{scanResult.title}</h3>
                  <p className="text-xs mt-0.5">{scanResult.message}</p>
                </div>
              </div>

              {scanResult.student && (
                <div className="bg-ncsc-surface rounded-xl p-4 border border-slate-200/70 space-y-3 text-xs">
                  <div className="flex justify-between items-start border-b border-slate-200/70 pb-2.5">
                    <div>
                      <span className="font-mono font-semibold text-ncsc-teal">{scanResult.student.participantId}</span>
                      <h4 className="font-semibold text-base text-slate-900">{scanResult.student.fullName}</h4>
                      <p className="text-slate-500">{scanResult.student.school}</p>
                    </div>
                    <StatusBadge status={scanResult.student.checkedInAt ? 'Checked In' : 'Not Checked In'} />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-slate-600">
                    <div>
                      <span className="text-[11px] text-slate-400 block">State</span>
                      <strong className="text-slate-900">{scanResult.student.state?.name}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Hostel</span>
                      <strong className="text-slate-900">{scanResult.student.hostelBlock} · {scanResult.student.hostelRoom}</strong>
                    </div>
                    {scanResult.registration?.event && (
                      <div className="col-span-2 pt-1 border-t border-slate-200/60">
                        <span className="text-[11px] text-slate-400 block">Verified Event Pass</span>
                        <strong className="text-ncsc-teal">{scanResult.registration.event.title}</strong> ({scanResult.registration.event.venue})
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 space-y-2 text-slate-400">
              <QrCode className="w-12 h-12 mx-auto stroke-1 text-slate-300" />
              <p className="font-semibold text-slate-600 text-sm">Ready to Scan Event Passes or IDs</p>
              <p className="text-xs max-w-sm mx-auto">
                Tap "Open Camera QR Scanner" or type a Participant ID to verify seat registration and mark attendance in real time.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Live Recent Scans Feed */}
      <div className="glass rounded-2xl p-5 border-slate-200/80 space-y-3">
        <h3 className="font-semibold text-sm text-ncsc-navy flex items-center gap-2">
          <Clock className="w-4 h-4 text-ncsc-teal" /> Recent Verified Scans
        </h3>
        {recentScans.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No QR scans logged yet.</p>
        ) : (
          <div className="divide-y divide-black/[0.05] text-xs">
            {recentScans.map((s) => (
              <div key={s.id} className="py-2.5 flex justify-between items-center">
                <div>
                  <span className="font-semibold text-slate-800">{s.record}</span>
                  <span className="ml-2 px-2 py-0.5 rounded bg-slate-100 text-[11px] font-mono text-slate-600">
                    {s.action}
                  </span>
                </div>
                <span className="text-slate-400 text-[11px]">
                  {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleVerifyCode}
        title="Scan Event Pass or Participant QR"
      />
    </div>
  );
};
