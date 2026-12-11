import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { ArrowLeft, Eye } from 'lucide-react';

export const SuperAdminAddEvent = () => {
  const navigate = useNavigate();
  const { addToast } = useNotifications();
  const [title, setTitle] = useState('');
  const [type, setType] = useState('WORKSHOP');
  const [resourcePerson, setResourcePerson] = useState('');
  const [description, setDescription] = useState('');
  // Default to today (local date), not a fixed day that may already be over.
  const [date, setDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [startTime, setStartTime] = useState('11:00');
  const [endTime, setEndTime] = useState('13:00');
  const [venue, setVenue] = useState('Innovation Lab');
  const [seats, setSeats] = useState('40');
  const [allowWaitlist, setAllowWaitlist] = useState(true);
  const [notifyOnPublish, setNotifyOnPublish] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (isPublished) => {
    if (!title.trim() || !resourcePerson.trim()) {
      addToast('warning', 'Missing Details', 'Fill title and resource person.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createEvent({
        title,
        type,
        description,
        resourcePerson,
        date,
        startTime,
        endTime,
        venue,
        seats: parseInt(seats, 10),
        allowWaitlist,
        notifyOnPublish,
        status: isPublished ? 'PUBLISHED' : 'DRAFT'
      });
      addToast('success', isPublished ? 'Published to Students' : 'Draft Saved', `Event "${title}" saved.`);
      navigate('/superadmin/events');
    } catch (err) {
      addToast('error', 'Failed to Save Event', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/superadmin/events')}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </button>

      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Create Masterclass or Field Visit
        </h1>
        <p className="text-xs text-slate-500">Configure seats, venue limits, and publish passes to student app</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event Form */}
        <div className="lg:col-span-2 glass rounded-card p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Event Title *</label>
            <input
              type="text"
              placeholder="e.g. Nanotechnology in Water Purification"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Session Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
              >
                <option value="WORKSHOP">Hands-on Laboratory Workshop</option>
                <option value="TALK">Distinguished Scientist Keynote</option>
                <option value="VISIT">Industrial / Solar Field Visit</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Resource Person / Speaker *</label>
              <input
                type="text"
                placeholder="e.g. Prof. Arvind Rao (IIT Kharagpur)"
                value={resourcePerson}
                onChange={(e) => setResourcePerson(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description & Prerequisites</label>
            <textarea
              rows={3}
              placeholder="Detailed overview of what participants will build or explore..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">End Time</label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Campus Venue *</label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Seat Capacity Cap *</label>
              <input
                type="number"
                min="5"
                max="500"
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-between gap-3 border-t border-black/[0.04]">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="border border-black/10 hover:bg-ncsc-paper text-slate-700 font-semibold px-4 py-2.5 rounded-xl text-xs"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-6 py-2.5 rounded-full text-xs transition-colors"
            >
              Publish to Students
            </button>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="glass rounded-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Eye className="w-4 h-4 text-ncsc-teal" /> Live Student View Preview
          </div>

          <div className="p-4 rounded-xl border border-black/[0.07] bg-ncsc-paper space-y-3 text-xs">
            <span className="text-[11px] font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
              {type}
            </span>
            <h4 className="font-serif font-semibold text-sm text-slate-900 leading-tight">
              {title || 'Session Title Preview'}
            </h4>
            <p className="text-slate-500 text-[11px]">By {resourcePerson || 'Resource Expert'}</p>
            <p className="text-slate-600 line-clamp-3 leading-relaxed">
              {description || 'Workshop syllabus, learning outcomes, and practical demonstrations.'}
            </p>
            <div className="pt-2 border-t border-black/[0.07] text-slate-500 space-y-1 text-[11px]">
              <div>
                <strong>Time:</strong> {date} · {startTime}
              </div>
              <div>
                <strong>Venue:</strong> {venue}
              </div>
              <div>
                <strong>Seats:</strong> 0 / {seats} filled
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
