import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { ArrowLeft } from 'lucide-react';

export const StudentWorkshopDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useNotifications();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    async function loadEvent() {
      try {
        const events = await api.listEvents();
        const found = events.find((e) => e.id === id);
        setEvent(found || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadEvent();
  }, [id]);

  const handleRegister = async () => {
    if (!id) return;
    setRegistering(true);
    try {
      const res = await api.registerForEvent(id);
      addToast('success', 'Workshop Registered', res.message);
      navigate(`/student/workshops/${id}/pass`);
    } catch (err) {
      addToast('error', 'Registration Failed', err.message || 'Could not register for workshop');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading workshop details...</div>;
  if (!event) return <div className="py-20 text-center text-xs text-slate-500">Workshop not found</div>;

  const percentFilled = Math.min(100, Math.round((event.registeredCount / event.seats) * 100));

  return (
    <div className="space-y-4">
      <button
        onClick={() => navigate('/student/workshops')}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Workshops
      </button>

      <div className="glass rounded-card p-5 space-y-4">
        <div className="flex justify-between items-start">
          <span className="text-[11px] font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
            {event.type}
          </span>
          {event.isFull ? (
            <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              Capacity Full
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-emerald-700 bg-ncsc-mint-soft px-2 py-0.5 rounded border border-transparent">
              {event.seatsLeft} Seats Available
            </span>
          )}
        </div>

        <div>
          <h2 className="font-serif font-semibold text-lg text-slate-900 leading-tight">{event.title}</h2>
          <p className="text-xs text-ncsc-teal font-semibold mt-1">Resource Person: {event.resourcePerson}</p>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed border-t border-black/[0.04] pt-3">{event.description}</p>

        <div className="grid grid-cols-2 gap-3 text-xs bg-ncsc-paper p-3.5 rounded-xl border border-black/[0.04]">
          <div>
            <span className="text-slate-400 block text-[11px]">Date & Time</span>
            <span className="font-semibold text-slate-800">
              {event.date} · {event.startTime} - {event.endTime}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Venue</span>
            <span className="font-semibold text-slate-800">{event.venue}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Registration Closes</span>
            <span className="font-semibold text-slate-800">{new Date(event.registrationCloses).toLocaleString()}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Eligible Cohort</span>
            <span className="font-semibold text-slate-800">{event.openTo} Participants</span>
          </div>
        </div>

        {/* Seat progress bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Seat Progress</span>
            <span className="font-semibold">
              {event.registeredCount} of {event.seats} filled
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${percentFilled >= 100 ? 'bg-rose-500' : 'bg-ncsc-sun'}`}
              style={{ width: `${percentFilled}%` }}
            />
          </div>
        </div>

        {new Date() > new Date(event.registrationCloses) ? (
          <div className="w-full bg-slate-100 text-slate-500 font-semibold py-3 rounded-xl text-xs text-center">
            Registration closed on {new Date(event.registrationCloses).toLocaleString('en-IN')}
          </div>
        ) : (
          <button
            onClick={handleRegister}
            disabled={registering}
            className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            {registering ? 'Processing...' : event.isFull ? 'Join Workshop Waitlist' : 'Register for Workshop'}
          </button>
        )}
      </div>
    </div>
  );
};
