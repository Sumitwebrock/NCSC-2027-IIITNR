import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Ticket } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { LifeBuoy, Plus, Clock, AlertCircle, ChevronRight, CheckCircle2 } from 'lucide-react';

export const StudentHelpdesk: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const { addToast } = useNotifications();

  // New ticket state
  const [category, setCategory] = useState('Accommodation & facilities');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('P3_NORMAL');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = async () => {
    try {
      const data = await api.listTickets();
      setTickets(data.tickets);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.createTicket({
        category,
        subject,
        description,
        priority
      });
      addToast('success', 'Ticket Raised', `Ticket ${res.id} created successfully.`);
      setShowNewModal(false);
      setSubject('');
      setDescription('');
      loadTickets();
    } catch (err: any) {
      addToast('error', 'Ticket Error', err.message || 'Could not raise ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    'Registration',
    'Login & account',
    'Accommodation & facilities',
    'Schedule & venue',
    'Evaluation',
    'Technical',
    'General assistance'
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-[30px] leading-[1.08] font-semibold tracking-tightest text-ncsc-ink">Support & Helpdesk</h2>
          <p className="text-xs text-slate-500">Track and resolve issues with the organizing team</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-3 py-2 rounded-full text-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> Raise Ticket
        </button>
      </div>

      {/* Ticket List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-500">Loading your tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="glass rounded-card p-8 text-center space-y-2">
            <LifeBuoy className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="font-serif font-semibold text-sm text-slate-800">No Tickets Raised</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              If you face issues with hostel, food, schedule or display stalls, raise a ticket here for priority resolution.
            </p>
          </div>
        ) : (
          tickets.map((t) => (
            <Link
              key={t.id}
              to={`/student/help/${t.id}`}
              className="glass rounded-card p-4 block hover:border-ncsc-teal/40 transition-all space-y-2"
            >
              <div className="flex justify-between items-start">
                <span className="font-mono text-xs font-semibold text-ncsc-teal">{t.id}</span>
                <StatusBadge status={t.status} />
              </div>
              <h3 className="font-serif font-semibold text-sm text-slate-900 leading-tight">
                {t.subject}
              </h3>
              <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-black/[0.04]">
                <span>{t.category}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {new Date(t.createdAt).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Raise Ticket Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-black/[0.04] pb-3">
              <h3 className="font-serif font-semibold text-base text-ncsc-navy">Raise Support Ticket</h3>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  placeholder="Brief summary of the problem"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="P1_CRITICAL">P1 · Critical (Immediate Medical / Power / Verification Issue)</option>
                  <option value="P2_HIGH">P2 · High (Hostel / Urgent Evaluation)</option>
                  <option value="P3_NORMAL">P3 · Normal (General Request)</option>
                  <option value="P4_LOW">P4 · Low (Feedback / Minor)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  rows={4}
                  placeholder="Please provide details (hostel room, stall number, specific issue)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-black/[0.07] text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold hover:brightness-95 transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
