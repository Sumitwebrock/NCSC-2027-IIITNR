import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { EventItem } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Calendar, Clock, MapPin, Users, Sparkles, ChevronRight, QrCode } from 'lucide-react';

export const StudentWorkshops: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'WORKSHOP' | 'TALK' | 'MY_REG'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await api.listEvents();
        setEvents(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  const filteredEvents = events.filter((ev) => {
    if (filter === 'ALL') return true;
    if (filter === 'WORKSHOP') return ev.type === 'WORKSHOP';
    if (filter === 'TALK') return ev.type === 'TALK' || ev.type === 'VISIT';
    if (filter === 'MY_REG') return !!ev.myRegistrationStatus;
    return true;
  });

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading events and workshops...</div>;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">Events & Workshops</h2>
        <p className="text-xs text-slate-500">Hands-on masterclasses and distinguished lectures</p>
      </div>

      {/* Filter Chips */}
      <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-semibold gap-1 overflow-x-auto">
        <button
          onClick={() => setFilter('ALL')}
          className={`flex-1 py-1.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            filter === 'ALL' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          All Events ({events.length})
        </button>
        <button
          onClick={() => setFilter('WORKSHOP')}
          className={`flex-1 py-1.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            filter === 'WORKSHOP' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          Workshops
        </button>
        <button
          onClick={() => setFilter('TALK')}
          className={`flex-1 py-1.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            filter === 'TALK' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          Talks & Visits
        </button>
        <button
          onClick={() => setFilter('MY_REG')}
          className={`flex-1 py-1.5 px-3 rounded-xl transition-all whitespace-nowrap ${
            filter === 'MY_REG' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          My Passes
        </button>
      </div>

      {/* Events List */}
      <div className="space-y-3">
        {filteredEvents.map((ev) => {
          const percentFilled = Math.min(100, Math.round((ev.registeredCount / ev.seats) * 100));

          return (
            <div key={ev.id} className="glass rounded-card p-4 space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-[11px] font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
                  {ev.type}
                </span>
                {ev.myRegistrationStatus ? (
                  <StatusBadge status={ev.myRegistrationStatus} />
                ) : ev.isFull ? (
                  <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    Full · Waitlist Open
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-ncsc-mint-soft px-2 py-0.5 rounded border border-transparent">
                    {ev.seatsLeft} seats left
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-serif font-semibold text-sm text-slate-900 leading-tight">
                  {ev.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">By {ev.resourcePerson}</p>
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-slate-600 pt-2 border-t border-black/[0.04]">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> {ev.date} · {ev.startTime}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> {ev.venue}
                </span>
              </div>

              {/* Seat Capacity Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Capacity</span>
                  <span>{ev.registeredCount} / {ev.seats} Seats</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${percentFilled >= 100 ? 'bg-rose-500' : 'bg-ncsc-sun'}`}
                    style={{ width: `${percentFilled}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center">
                {ev.myRegistrationStatus ? (
                  <Link
                    to={`/student/workshops/${ev.id}/pass`}
                    className="w-full flex items-center justify-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2 rounded-xl text-xs transition-colors"
                  >
                    <QrCode className="w-4 h-4" /> View QR Event Pass
                  </Link>
                ) : (
                  <Link
                    to={`/student/workshops/${ev.id}`}
                    className="w-full flex items-center justify-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2 rounded-xl text-xs transition-colors"
                  >
                    View Details & Register <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
