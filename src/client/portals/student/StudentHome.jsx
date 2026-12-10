import { PhoneAppCard } from '../../components/common/PhoneAppCard';
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { QrCode, Calendar, Sparkles, MapPin, MessageSquare, ArrowUpRight, Pin, Award } from 'lucide-react';

/** Colour rotation for stacked cards (sky → sun → olive → orchid). */
const STACK = ['bg-ncsc-sky', 'bg-ncsc-sun', 'bg-ncsc-olive', 'bg-ncsc-orchid'];

/** Names the greeting cycles through. */
const PLACES = ['NCSC', 'IIIT NR'];

const SHORTCUTS = [
  { to: '/student/schedule', label: 'Schedule', icon: Calendar },
  { to: '/student/workshops', label: 'Workshops', icon: Sparkles },
  { to: '/student/venue', label: 'Venue', icon: MapPin },
  { to: '/student/contacts', label: 'Contacts', icon: MessageSquare }
];

export const StudentHome = () => {
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [day, setDay] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placeIdx, setPlaceIdx] = useState(0);

  // Greeting alternates between the event and the host campus every few seconds
  useEffect(() => {
    const t = window.setInterval(() => setPlaceIdx((i) => (i + 1) % PLACES.length), 3500);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [profile, ann, sched] = await Promise.all([
          api.getStudentProfile(),
          api.getAnnouncements().catch(() => []),
          api.getSchedule().catch(() => [])
        ]);
        setStudent(profile);
        setAnnouncements(ann.filter((a) => a.status === 'LIVE').slice(0, 3));
        const list = sched.filter((s) => s.visibleTo === 'ALL' || s.visibleTo === 'STUDENT');
        setSessions(list);
        if (list.length) setDay(list[0].day);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const days = useMemo(() => [...new Set(sessions.map((s) => s.day))].sort(), [sessions]);
  const todays = sessions.filter((s) => s.day === day).slice(0, 4);

  if (loading) {
    return <div className="flex items-center justify-center py-24 text-slate-500 text-sm">Loading…</div>;
  }

  const name = student?.fullName || user?.fullName || 'Student';
  const firstName = name.split(' ')[0];
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const checkedIn = !!student?.checkedInAt;
  const panel = student?.project?.panel?.name?.split('·')[0]?.trim();

  return (
    <div className="space-y-3">
      {/* Big page title */}
      <div className="pt-2 pb-1">
        <h1 className="text-[32px] leading-[1.05] font-semibold tracking-tightest text-ncsc-ink">
          Hi {firstName},<br />
          <span className="text-slate-400">
            welcome to{' '}
            <span
              key={placeIdx}
              className="inline-block"
              style={{ animation: 'riseIn .5s cubic-bezier(.2,.8,.2,1) both' }}
            >
              {PLACES[placeIdx]}
            </span>
          </span>
        </h1>
      </div>

      <PhoneAppCard />

      {/* Profile card */}
      <section className="card-soft p-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-[72px] h-[72px] rounded-full bg-ncsc-sun flex items-center justify-center text-2xl font-semibold text-ncsc-ink">
              {initials}
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full border-[3px] border-white ${checkedIn ? 'bg-emerald-500' : 'bg-slate-300'}`}
              title={checkedIn ? 'Checked in' : 'Not checked in yet'}
            />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-semibold text-ncsc-ink leading-tight truncate">{name}</p>
            <p className="text-[13px] text-slate-500 mt-0.5 truncate">
              {student?.state?.name} · {student?.studentClass}
            </p>
            <p className="text-[13px] text-slate-500 truncate">
              Mentor: {student?.state?.mentor?.fullName || 'to be assigned'}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          {SHORTCUTS.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex flex-col items-center gap-1.5 group" aria-label={label}>
              <span className="w-12 h-12 rounded-full bg-ncsc-paper border border-black/5 flex items-center justify-center text-ncsc-ink group-hover:bg-ncsc-sun group-hover:text-ncsc-ink transition-colors">
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span className="text-[11px] text-slate-500">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Participant ID tile */}
      <Link to="/student/id-card" className="block gloss lift bg-ncsc-sun rounded-card p-5 group">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[13px] font-medium text-ncsc-ink/70">Participant ID</p>
            <p className="mt-1 font-mono text-[22px] font-semibold tracking-wide text-ncsc-ink">
              {student?.participantId}
            </p>
          </div>
          <span className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center">
            <QrCode className="w-5 h-5 text-ncsc-ink" />
          </span>
        </div>
        <div className="mt-6 flex items-end justify-between">
          <span className="inline-flex items-center h-9 px-4 rounded-full bg-white/60 text-[13px] font-medium text-ncsc-ink">
            {checkedIn ? '● Checked in' : student?.registrationStatus?.replace(/_/g, ' ').toLowerCase() || 'registered'}
          </span>
          <span className="btn-circle-ink w-12 h-12">
            <ArrowUpRight className="w-5 h-5" />
          </span>
        </div>
      </Link>

      {/* Evaluation slot */}
      <Link to="/student/evaluation" className="flex items-center justify-between card-soft lift p-4 pr-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-12 h-12 rounded-full bg-ncsc-mint-soft flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-emerald-800" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] text-slate-500">My evaluation</p>
            <p className="font-medium text-ncsc-ink truncate">
              {panel ? `${panel} · ${student?.project?.slotTime || 'slot soon'}` : 'Panel to be announced'}
            </p>
          </div>
        </div>
        <span className="btn-circle w-11 h-11 shrink-0">
          <ArrowUpRight className="w-[18px] h-[18px]" />
        </span>
      </Link>

      {/* Schedule: day chips + stacked colour cards */}
      {days.length > 0 && (
        <section className="pt-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[22px] font-semibold tracking-tight text-ncsc-ink">Schedule</h2>
            <Link to="/student/schedule" className="btn-circle w-10 h-10" aria-label="Full schedule">
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-3 -mx-4 px-4 no-scrollbar">
            {days.map((d) => (
              <button key={d} onClick={() => setDay(d)} className={d === day ? 'chip-active' : 'chip'}>
                Day {d}
              </button>
            ))}
          </div>
          <div className="rounded-[2rem] bg-white/70 border border-black/[0.04] p-2 space-y-2">
            {todays.map((s, i) => (
              <div
                key={s.id}
                className={`${STACK[i % STACK.length]} gloss lift rounded-[1.6rem] p-5`}
                style={{ animation: `riseIn .5s cubic-bezier(.2,.8,.2,1) ${i * 70}ms backwards` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] text-ncsc-ink/65">
                      {s.startTime} – {s.endTime}
                    </p>
                    <p className="mt-1 text-[17px] font-medium text-ncsc-ink leading-snug">{s.session}</p>
                  </div>
                  <span className="w-11 h-11 rounded-full bg-black/[0.08] flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-4 h-4 text-ncsc-ink" />
                  </span>
                </div>
                <p className="mt-4 text-[13px] font-medium text-ncsc-ink flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {s.venue}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Announcements */}
      <section className="pt-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[22px] font-semibold tracking-tight text-ncsc-ink">Notices</h2>
          <Link to="/student/announcements" className="btn-circle w-10 h-10" aria-label="All notices">
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="space-y-2">
          {announcements.length === 0 && <p className="text-sm text-slate-500 card-soft p-5">No notices right now.</p>}
          {announcements.map((ann) => (
            <Link to="/student/announcements" key={ann.id} className="block card-soft lift p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-ncsc-ink leading-snug">{ann.title}</p>
                {ann.pinned && (
                  <span
                    className="w-8 h-8 rounded-full bg-ncsc-sun flex items-center justify-center shrink-0"
                    title="Pinned"
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[13px] text-slate-500 leading-relaxed line-clamp-2">{ann.message}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
