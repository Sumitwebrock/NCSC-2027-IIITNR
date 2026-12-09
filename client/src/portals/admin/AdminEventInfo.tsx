import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { ScheduleSession } from '../../types';
import { useNotifications } from '../../context/NotificationContext';
import { Calendar, Plus, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export const AdminEventInfo: React.FC = () => {
  const [sessions, setSessions] = useState<ScheduleSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const { addToast } = useNotifications();

  // Form
  const [day, setDay] = useState('1');
  const [date, setDate] = useState('2026-11-12');
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('10:30 AM');
  const [session, setSession] = useState('');
  const [venue, setVenue] = useState('Main Auditorium');
  const [visibleTo, setVisibleTo] = useState('ALL');
  const [submitting, setSubmitting] = useState(false);

  const loadSchedule = async () => {
    try {
      const data = await api.getSchedule();
      setSessions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session.trim()) return;

    setSubmitting(true);
    try {
      await api.createScheduleSession({
        day: parseInt(day, 10),
        date,
        startTime,
        endTime,
        session,
        venue,
        visibleTo
      });
      addToast('success', 'Session Added', 'Schedule slot published successfully.');
      setShowAddModal(false);
      setSession('');
      loadSchedule();
    } catch (err: any) {
      addToast('error', 'Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Event Information & Program Schedule</h1>
          <p className="text-xs text-slate-500">Configure master program schedule, venues, and cohort visibility</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Schedule Session
        </button>
      </div>

      {/* Program Table */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Day & Date</th>
                <th className="py-3 px-4">Time Slot</th>
                <th className="py-3 px-4">Program Session</th>
                <th className="py-3 px-4">Venue</th>
                <th className="py-3 px-4">Visible To</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-ncsc-paper/70">
                  <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                    Day {s.day} ({s.date})
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-ncsc-teal whitespace-nowrap">
                    {s.startTime} – {s.endTime}
                  </td>
                  <td className="py-3 px-4 font-serif font-semibold text-slate-900">{s.session}</td>
                  <td className="py-3 px-4 text-slate-600">{s.venue}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-700 font-semibold">
                      {s.visibleTo}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-black/[0.04] pb-3">
              <h3 className="font-serif font-semibold text-base text-ncsc-navy">Add Program Session</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleAddSession} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Event Day</label>
                  <select
                    value={day}
                    onChange={(e) => {
                      setDay(e.target.value);
                      setDate(e.target.value === '1' ? '2026-11-12' : e.target.value === '2' ? '2026-11-13' : '2026-11-14');
                    }}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                  >
                    <option value="1">Day 1 (Nov 12)</option>
                    <option value="2">Day 2 (Nov 13)</option>
                    <option value="3">Day 3 (Nov 14)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Visibility</label>
                  <select
                    value={visibleTo}
                    onChange={(e) => setVisibleTo(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                  >
                    <option value="ALL">All Participants</option>
                    <option value="STUDENTS">Students Only</option>
                    <option value="MENTORS">Mentors Only</option>
                    <option value="JUDGES">Judges Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 09:30 AM"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 11:30 AM"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Session Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Grand Valedictory and Prize Distribution"
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Campus Venue *</label>
                <input
                  type="text"
                  placeholder="e.g. Main Auditorium, Ground Floor"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 rounded-xl border border-black/[0.07] text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold hover:brightness-95"
                >
                  {submitting ? 'Adding...' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
