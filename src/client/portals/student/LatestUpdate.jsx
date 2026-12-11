import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bell, Clock, MapPin } from 'lucide-react';

/** "2026-11-12" + "09:30" -> local Date (null when the session has no usable date/time). */
function toDate(date, time) {
  if (!date || !/^\d{1,2}:\d{2}/.test(time || '')) return null;
  const [h, m] = time.split(':').map((v) => parseInt(v, 10));
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(h, m, 0, 0);
  return d;
}

function whenLabel(start, now) {
  const mins = Math.round((start - now) / 60000);
  if (mins < 60) return `in ${Math.max(mins, 1)} min`;
  const sameDay = start.toDateString() === now.toDateString();
  const time = start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return `today, ${time}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (start.toDateString() === tomorrow.toDateString()) return `tomorrow, ${time}`;
  return `${start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${time}`;
}

function agoLabel(date, now) {
  const mins = Math.round((now - date) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/**
 * Top-of-home card with the most relevant thing right now:
 * the session happening now, else the next one, else the newest notice.
 */
export default function LatestUpdate({ sessions, notices }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);

  const timed = sessions
    .map((s) => ({ ...s, start: toDate(s.date, s.startTime), end: toDate(s.date, s.endTime) }))
    .filter((s) => s.start)
    .sort((a, b) => a.start - b.start);
  const live = timed.find((s) => s.start <= now && (s.end ? now < s.end : false));
  const next = live ? null : timed.find((s) => s.start > now);
  const session = live || next;

  if (session) {
    return (
      <Link to="/student/schedule" className="block rounded-card bg-ncsc-ink text-white p-5 lift">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[13px] font-medium text-white/80">
            <span className="relative flex w-2.5 h-2.5">
              {live && <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping" />}
              <span className={`relative w-2.5 h-2.5 rounded-full ${live ? 'bg-emerald-400' : 'bg-ncsc-sun'}`} />
            </span>
            {live ? 'Happening now' : `Up next · ${whenLabel(session.start, now)}`}
          </span>
          <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <ArrowUpRight className="w-[18px] h-[18px]" />
          </span>
        </div>
        <p className="mt-3 text-[22px] leading-tight font-semibold tracking-tight">{session.session}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-white/70">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {session.startTime} – {session.endTime}
          </span>
          {session.venue && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> {session.venue}
            </span>
          )}
        </div>
      </Link>
    );
  }

  const latest = [...notices].sort(
    (a, b) => new Date(b.publishAt || b.createdAt) - new Date(a.publishAt || a.createdAt)
  )[0];
  if (!latest) return null;

  return (
    <Link to="/student/announcements" className="block rounded-card bg-ncsc-ink text-white p-5 lift">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[13px] font-medium text-white/80">
          <Bell className="w-4 h-4 text-ncsc-sun" />
          Latest notice · {agoLabel(new Date(latest.publishAt || latest.createdAt), now)}
        </span>
        <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
          <ArrowUpRight className="w-[18px] h-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-[20px] leading-tight font-semibold tracking-tight">{latest.title}</p>
      <p className="mt-1.5 text-[13px] text-white/70 leading-relaxed line-clamp-2">{latest.message}</p>
    </Link>
  );
}
