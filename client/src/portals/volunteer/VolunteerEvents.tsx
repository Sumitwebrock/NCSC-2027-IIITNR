import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { useNotifications } from '../../context/NotificationContext';
import { Calendar, MapPin, Clock, CheckCircle2, Users } from 'lucide-react';

export const VolunteerEvents: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const { addToast } = useNotifications();

  const loadEvents = async () => {
    try {
      const res = await api.getVolunteerOverview();
      setEvents(res.events || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const openRoster = async (ev: any) => {
    setSelectedEvent(ev);
    setLoadingAttendees(true);
    try {
      const regs = await api.getEventRegistrations(ev.id);
      setAttendees(regs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAttendees(false);
    }
  };

  const handleMarkAttended = async (reg: any) => {
    try {
      const res = await api.checkInVolunteerEventEntry({
        eventId: selectedEvent.id,
        passToken: reg.qrToken
      });
      addToast('success', 'Attendance Verified', res.message);
      openRoster(selectedEvent);
      loadEvents();
    } catch (err: any) {
      addToast('error', 'Failed', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-semibold text-2xl text-ncsc-navy">Events & Workshops Attendance</h1>
        <p className="text-xs text-slate-500">Live attendee rosters and entry verification across all venues</p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading events...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((ev) => {
            const pct = ev.registeredCount > 0 ? Math.round((ev.attendedCount / ev.registeredCount) * 100) : 0;
            return (
              <div key={ev.id} className="glass rounded-2xl p-5 border-slate-200/80 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
                    {ev.type}
                  </span>
                  <span className="text-xs font-semibold text-slate-600">
                    {ev.attendedCount} / {ev.registeredCount} Attended
                  </span>
                </div>

                <h3 className="font-semibold text-base text-ncsc-navy leading-tight">{ev.title}</h3>

                <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {ev.date} · {ev.startTime}–{ev.endTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {ev.venue}
                  </span>
                </div>

                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-ncsc-sun h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>

                <div className="pt-2 border-t border-black/[0.04] flex justify-between items-center text-xs">
                  <span className="text-slate-400">Capacity: {ev.seats} seats</span>
                  <button
                    onClick={() => openRoster(ev)}
                    className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-1.5 rounded-full transition-colors"
                  >
                    Open Attendee Roster
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Attendee Roster Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={`Roster · ${selectedEvent?.title || ''}`}
        maxWidth="2xl"
      >
        {loadingAttendees ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading attendee roster...</div>
        ) : attendees.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">No students registered for this event yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-black/[0.07] text-slate-500">
                <tr>
                  <th className="py-2">Participant ID</th>
                  <th className="py-2">Student Name</th>
                  <th className="py-2">State</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {attendees.map((reg) => (
                  <tr key={reg.id}>
                    <td className="py-2.5 font-mono font-semibold text-ncsc-teal">{reg.student?.participantId}</td>
                    <td className="py-2.5 font-semibold text-slate-900">{reg.student?.fullName}</td>
                    <td className="py-2.5 text-slate-600">{reg.student?.state?.name}</td>
                    <td className="py-2.5"><StatusBadge status={reg.status} size="sm" /></td>
                    <td className="py-2.5 text-right">
                      {reg.attendedAt ? (
                        <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : reg.status === 'REGISTERED' ? (
                        <button
                          onClick={() => handleMarkAttended(reg)}
                          className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-3 py-1 rounded-full text-[11px]"
                        >
                          Admit Entry
                        </button>
                      ) : (
                        <span className="text-slate-400 italic">{reg.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};
