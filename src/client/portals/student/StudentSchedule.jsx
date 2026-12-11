import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { MapPin } from 'lucide-react';

export const StudentSchedule = () => {
  const [sessions, setSessions] = useState([]);
  const [activeDay, setActiveDay] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Evaluation sessions are not shown in the student app.
        setSessions((await api.getSchedule()).filter((s) => !/evaluation/i.test(s.session)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const daySessions = sessions.filter((s) => s.day === activeDay);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading schedule...</div>;

  return (
    <div className="space-y-4">
      {/* Page Title */}
      <div>
        <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">
          Official Program Schedule
        </h2>
        <p className="text-xs text-slate-500">National Child Science Congress 2026 · IIIT Naya Raipur</p>
      </div>

      {/* Day chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
        {[1, 2, 3].map((day) => (
          <button key={day} onClick={() => setActiveDay(day)} className={activeDay === day ? 'chip-active' : 'chip'}>
            Day {day} · {day === 1 ? 'Nov 12' : day === 2 ? 'Nov 13' : 'Nov 14'}
          </button>
        ))}
      </div>

      {/* Sessions: stacked colour cards */}
      {daySessions.length > 0 && (
        <div className="rounded-[2rem] bg-white/70 border border-black/[0.04] p-2 space-y-2">
          {daySessions.map((session, idx) => {
            const tone = ['bg-ncsc-sky', 'bg-ncsc-sun', 'bg-ncsc-olive', 'bg-ncsc-orchid'][idx % 4];
            return (
              <div
                key={`${activeDay}-${session.id || idx}`}
                className={`${tone} gloss lift rounded-[1.6rem] p-5`}
                style={{ animation: `riseIn .5s cubic-bezier(.2,.8,.2,1) ${idx * 60}ms backwards` }}
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] text-ncsc-ink/65">
                      {session.startTime} – {session.endTime}
                    </p>
                    <h3 className="mt-1 text-[17px] font-medium text-ncsc-ink leading-snug">{session.session}</h3>
                  </div>
                  <span className="h-8 px-3 rounded-full bg-black/[0.08] text-[11px] font-medium text-ncsc-ink flex items-center shrink-0 capitalize">
                    {String(session.visibleTo).toLowerCase()}
                  </span>
                </div>
                <p className="mt-4 text-[13px] font-medium text-ncsc-ink flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {session.venue}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
