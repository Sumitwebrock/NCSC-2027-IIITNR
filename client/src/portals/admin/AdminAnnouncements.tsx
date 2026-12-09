import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Announcement } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, Plus, Pin, Clock, Send, Users } from 'lucide-react';

export const AdminAnnouncements: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { addToast } = useNotifications();

  // Form state
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('ALL');
  const [pinned, setPinned] = useState(false);
  const [status, setStatus] = useState('LIVE');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const data = await api.getAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setSubmitting(true);
    try {
      await api.createAnnouncement({
        title,
        message,
        audience,
        pinned,
        status
      });
      addToast('success', 'Announcement Published', 'Dispatched to target audience notification hubs.');
      setShowModal(false);
      setTitle('');
      setMessage('');
      loadData();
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
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Campus Announcements & Broadcasts</h1>
          <p className="text-xs text-slate-500">Publish institutional updates, schedule changes, and logistical alerts</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> New Announcement
        </button>
      </div>

      {/* Announcements List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-500">Loading notices...</div>
        ) : announcements.map((ann) => (
          <div key={ann.id} className="glass rounded-card p-5 space-y-2 text-xs">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-ncsc-teal text-[11px]">
                  Target: {ann.audience}
                </span>
                {ann.pinned && (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] bg-ncsc-sun-soft text-amber-800 font-semibold">
                    <Pin className="w-3 h-3" /> PINNED
                  </span>
                )}
              </div>
              <StatusBadge status={ann.status} size="sm" />
            </div>

            <h3 className="font-serif font-semibold text-base text-slate-900">{ann.title}</h3>
            <p className="text-slate-600 leading-relaxed">{ann.message}</p>

            <div className="flex justify-between items-center text-[11px] text-slate-400 pt-2 border-t border-black/[0.04]">
              <span>Author: {ann.author?.fullName || 'Event Administration'}</span>
              <span>Published: {new Date(ann.createdAt).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-black/[0.04] pb-3">
              <h3 className="font-serif font-semibold text-base text-ncsc-navy">Compose Announcement</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Day 2 Evaluation Slots Commencing Promptly at 9 AM"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Audience</label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="ALL">All Participants & Staff</option>
                  <option value="STUDENTS">Students Only</option>
                  <option value="MENTORS">State Mentors Only</option>
                  <option value="JUDGES">Evaluation Judges</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Message Body *</label>
                <textarea
                  rows={4}
                  placeholder="Detailed announcement text..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pinned-cb"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="w-4 h-4 text-ncsc-teal rounded focus:ring-ncsc-ink/10"
                />
                <label htmlFor="pinned-cb" className="font-semibold text-slate-700 cursor-pointer">
                  Pin to top of student and mentor dashboards
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 rounded-xl border border-black/[0.07] text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold hover:brightness-95"
                >
                  {submitting ? 'Publishing...' : 'Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
