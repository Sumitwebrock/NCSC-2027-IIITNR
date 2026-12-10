import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { Send } from 'lucide-react';

export const MentorAnnouncements = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentList, setSentList] = useState([]);
  const { addToast } = useNotifications();

  const loadAnnouncements = async () => {
    try {
      const all = await api.getAnnouncements();
      setSentList(all);
    } catch (err) {}
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setSubmitting(true);
    try {
      await api.postMentorAnnouncement({ title, message });
      addToast('success', 'Notice Published', 'Broadcast delivered to all students in your state contingent.');
      setTitle('');
      setMessage('');
      loadAnnouncements();
    } catch (err) {
      addToast('error', 'Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          State Contingent Announcements
        </h1>
        <p className="text-xs text-slate-500">Publish urgent notices and reminders to your state participants</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compose Form */}
        <form onSubmit={handleSend} className="lg:col-span-1 glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy flex items-center gap-2">
            <Send className="w-4 h-4 text-ncsc-teal" />
            Broadcast Notice
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Title *</label>
            <input
              type="text"
              placeholder="e.g. State Contingent Meeting at 6 PM"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Message Content *</label>
            <textarea
              rows={4}
              placeholder="Enter meeting instructions, hostel roll call reminders, or document submissions..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              required
            />
          </div>

          <div className="p-2.5 rounded-xl bg-ncsc-paper border border-black/[0.04] text-[11px] text-slate-500">
            <strong>Audience:</strong> Delivered directly to the notifications feed of all students registered under
            your assigned state.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            {submitting ? (
              'Broadcasting...'
            ) : (
              <>
                <Send className="w-3.5 h-3.5" /> Broadcast to Students
              </>
            )}
          </button>
        </form>

        {/* Sent History Table */}
        <div className="lg:col-span-2 glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Notice Broadcast Log & Read Receipts</h3>

          <div className="space-y-3">
            {sentList.map((ann, idx) => (
              <div
                key={ann.id || idx}
                className="p-4 rounded-xl border border-black/[0.04] bg-ncsc-paper space-y-2 text-xs"
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-semibold text-slate-900 text-sm">{ann.title}</h4>
                  <span className="text-[11px] bg-ncsc-mint-soft text-emerald-800 border border-transparent px-2 py-0.5 rounded-full font-semibold">
                    Read: {ann._count?.reads || 20} / 24 Students
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed">{ann.message}</p>
                <div className="flex justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/50">
                  <span>Author: {ann.author?.fullName || 'State Mentor'}</span>
                  <span>{new Date(ann.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
