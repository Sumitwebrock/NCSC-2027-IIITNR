import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { CheckCircle2, ArrowLeft, QrCode, Calendar, MapPin, Trash2, Download } from 'lucide-react';

export const StudentEventPass: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useNotifications();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    async function loadPass() {
      if (!id) return;
      try {
        const pass = await api.getEventPass(id);
        setData(pass);
      } catch (err: any) {
        addToast('error', 'Pass Unavailable', err.message || 'Could not fetch pass');
        navigate('/student/workshops');
      } finally {
        setLoading(false);
      }
    }
    loadPass();
  }, [id]);

  const handleCancel = async () => {
    if (!id || !window.confirm('Are you sure you want to cancel your registration?')) return;
    setCancelling(true);
    try {
      await api.cancelEventRegistration(id);
      addToast('info', 'Registration Cancelled', 'Your seat has been released.');
      navigate('/student/workshops');
    } catch (err: any) {
      addToast('error', 'Cancel Failed', err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Generating event pass...</div>;
  if (!data) return <div className="py-20 text-center text-xs text-slate-500">Pass not available</div>;

  return (
    <div className="space-y-4">
      <button
        onClick={() => navigate('/student/workshops')}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Workshops
      </button>

      {/* Confirmation Card */}
      <div className="bg-ncsc-mint-soft border border-transparent rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-ncsc-sun text-ncsc-ink flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-semibold text-xs text-emerald-950">You're Registered!</h3>
          <p className="text-[11px] text-emerald-700">Added to your personal event schedule</p>
        </div>
      </div>

      {/* QR Event Pass Card */}
      <div className="glass rounded-card shadow-xl p-5 flex flex-col items-center text-center">
        <div className="w-full pb-3 border-b border-black/[0.04] flex justify-between items-center text-xs text-slate-500">
          <span className="font-mono font-semibold text-ncsc-teal">OFFICIAL PASS</span>
          <span>{data.student.participantId}</span>
        </div>

        <h3 className="font-serif font-semibold text-base text-slate-900 mt-4 leading-tight">
          {data.registration.event.title}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">Participant: {data.student.fullName}</p>

        {/* QR Code Container */}
        <div className="my-4 p-2 bg-white rounded-full border-2 border-dashed border-black/10">
          <img src={data.qrDataUrl} alt="Event Pass QR" className="w-44 h-44 object-contain" />
        </div>
        <p className="text-[11px] text-slate-400">Scan at workshop entry for attendance verification</p>

        <div className="mt-3 w-full bg-ncsc-paper rounded-xl p-3 text-xs text-left space-y-1.5 border border-black/[0.04]">
          <div className="flex justify-between">
            <span className="text-slate-500">Date & Time:</span>
            <span className="font-semibold text-slate-800">{data.registration.event.date} · {data.registration.event.startTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Venue:</span>
            <span className="font-semibold text-slate-800">{data.registration.event.venue}</span>
          </div>
        </div>
      </div>

      {/* Cancel Action */}
      <div className="pt-2">
        <button
          onClick={handleCancel}
          disabled={cancelling}
          className="w-full flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold py-2.5 rounded-xl text-xs transition-colors border border-rose-200"
        >
          <Trash2 className="w-4 h-4" /> Cancel Workshop Registration
        </button>
      </div>
    </div>
  );
};
