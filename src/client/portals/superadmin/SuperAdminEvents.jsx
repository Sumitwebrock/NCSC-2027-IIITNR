import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MetricCard } from '../../components/common/MetricCard';
import { Modal } from '../../components/common/Modal';
import { useNotifications } from '../../context/NotificationContext';
import { Calendar, Plus, Users, Clock, Sparkles, CheckCircle2 } from 'lucide-react';

export const SuperAdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const { addToast } = useNotifications();

  const loadData = async () => {
    try {
      const data = await api.listEvents();
      setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleViewRegistrations = async (ev) => {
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

  const handleMarkAttendance = async (qrToken) => {
    try {
      await api.checkInEventEntry({ passToken: qrToken });
      addToast('success', 'Attendance Marked', 'Event entry pass verified.');
      if (selectedEvent) handleViewRegistrations(selectedEvent);
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  const filteredEvents = events.filter((ev) => {
    if (filter === 'ALL') return true;
    if (filter === 'DRAFT') return ev.status === 'DRAFT';
    return ev.type === filter;
  });

  const publishedCount = events.filter((e) => e.status === 'PUBLISHED').length;
  const totalSeats = events.reduce((sum, e) => sum + e.seats, 0);
  const totalRegistrations = events.reduce((sum, e) => sum + e.registeredCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Events & Workshops</h1>
          <p className="text-xs text-slate-500">Manage workshops, talks, campus visits, seat limits, and attendance</p>
        </div>
        <Link
          to="/superadmin/events/new"
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> + Add event
        </Link>
      </div>

      {/* Filter Pills (Slide 64) */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {[
          { key: 'ALL', label: `All (${events.length})` },
          { key: 'WORKSHOP', label: `Workshops (${events.filter((e) => e.type === 'WORKSHOP').length})` },
          { key: 'TALK', label: `Talks (${events.filter((e) => e.type === 'TALK').length})` },
          { key: 'VISIT', label: `Visits (${events.filter((e) => e.type === 'VISIT').length})` },
          { key: 'DRAFT', label: `Drafts (${events.filter((e) => e.status === 'DRAFT').length})` }
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3.5 py-1.5 rounded-full border transition-colors ${
              filter === f.key
                ? 'bg-ncsc-sun text-ncsc-ink border-ncsc-navy'
                : 'bg-white text-slate-600 border-black/[0.07] hover:bg-ncsc-paper'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* KPIs */}
      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Published Events"
          value={publishedCount}
          subtitle="Visible in student app"
          icon={<Calendar className="w-5 h-5" />}
          accent="navy"
        />
        <MetricCard
          title="Total Seats"
          value={totalSeats}
          subtitle="Across all venues"
          icon={<Users className="w-5 h-5 text-ncsc-teal" />}
          accent="teal"
        />
        <MetricCard
          title="Student Registrations"
          value={totalRegistrations}
          subtitle="Event passes issued"
          icon={<Sparkles className="w-5 h-5 text-emerald-600" />}
          accent="emerald"
        />
        <MetricCard
          title="Events Today"
          value={events.filter((e) => e.status === 'PUBLISHED').length}
          subtitle="Active schedule"
          icon={<Clock className="w-5 h-5 text-ncsc-amber" />}
          accent="amber"
        />
      </div>

      {/* Events List Table */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Venue</th>
                <th className="py-3 px-4">Seats</th>
                <th className="py-3 px-4">Registration</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {filteredEvents.map((ev) => {
                const pct = Math.min(100, Math.round((ev.registeredCount / ev.seats) * 100));
                const regState = ev.status === 'DRAFT' ? 'Not open' : ev.isFull ? 'Full' : 'Open';
                return (
                  <tr key={ev.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 max-w-sm">
                      <p className="font-semibold text-slate-900 leading-tight">{ev.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {ev.type} · {ev.resourcePerson}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {ev.date} · {ev.startTime}–{ev.endTime}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{ev.venue}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="space-y-1 w-28">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>
                            {ev.registeredCount} / {ev.seats}
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct >= 100 ? 'bg-rose-500' : 'bg-ncsc-sun'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={regState} size="sm" />
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={ev.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleViewRegistrations(ev)}
                        className="text-ncsc-teal hover:underline font-semibold text-xs"
                      >
                        Registrations
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registrations & Attendance Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={`Attendees · ${selectedEvent?.title || ''}`}
        maxWidth="2xl"
      >
        {loadingAttendees ? (
          <div className="py-8 text-center text-xs text-slate-500">Loading registrations...</div>
        ) : attendees.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">No students registered yet.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-black/[0.04] text-slate-500">
              <tr>
                <th className="py-2">Participant ID</th>
                <th className="py-2">Name</th>
                <th className="py-2">State</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Entry Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {attendees.map((reg) => (
                <tr key={reg.id}>
                  <td className="py-2.5 font-mono font-semibold text-ncsc-teal">{reg.student?.participantId}</td>
                  <td className="py-2.5 font-semibold text-slate-800">{reg.student?.fullName}</td>
                  <td className="py-2.5 text-slate-600">{reg.student?.state?.name}</td>
                  <td className="py-2.5">
                    <StatusBadge status={reg.status} size="sm" />
                  </td>
                  <td className="py-2.5 text-right">
                    {reg.attendedAt ? (
                      <span className="text-emerald-700 font-semibold flex items-center justify-end gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Attended
                      </span>
                    ) : (
                      <button
                        onClick={() => handleMarkAttendance(reg.qrToken)}
                        className="px-2.5 py-1 rounded-full bg-ncsc-sun text-ncsc-ink font-semibold text-[11px]"
                      >
                        Mark Entry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>
    </div>
  );
};
