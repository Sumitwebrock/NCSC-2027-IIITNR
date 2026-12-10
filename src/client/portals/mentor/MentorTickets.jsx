import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { Plus } from 'lucide-react';

export const MentorTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { addToast } = useNotifications();

  // Form state
  const [category, setCategory] = useState('Accommodation & facilities');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('P2_HIGH');
  const [studentId, setStudentId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [tRes, sRes] = await Promise.all([api.listTickets(), api.getMyStudents()]);
      setTickets(tRes.tickets);
      setStudents(sRes.students);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      await api.createTicket({
        category,
        subject,
        description,
        priority,
        studentId: studentId || undefined
      });
      addToast('success', 'Ticket Raised', 'Support ticket submitted to organizing administration.');
      setShowModal(false);
      setSubject('');
      setDescription('');
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
            Contingent Support & Tickets
          </h1>
          <p className="text-xs text-slate-500">Raise and track state-level issues with campus administrators</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> Raise Escalation Ticket
        </button>
      </div>

      {/* Tickets List */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Ticket ID</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Raised Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Loading tickets...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No support tickets currently active.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal">{t.id}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{t.subject}</td>
                    <td className="py-3 px-4 text-slate-600">{t.category}</td>
                    <td className="py-3 px-4 font-semibold text-rose-600">{t.priority.replace(/_/g, ' ')}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={t.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-slate-400">{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-black/[0.04] pb-3">
              <h3 className="font-serif font-semibold text-base text-ncsc-navy">Raise Contingent Ticket</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Associate with Student (Optional)</label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="">-- General Contingent Issue --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.participantId} - {s.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="Accommodation & facilities">Accommodation & facilities</option>
                  <option value="Schedule & venue">Schedule & venue</option>
                  <option value="Evaluation">Evaluation stall power / equipment</option>
                  <option value="Registration">Registration & ID card correction</option>
                  <option value="General assistance">Medical / General assistance</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  placeholder="Summary of issue"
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
                  <option value="P1_CRITICAL">P1 · Critical (Urgent response needed)</option>
                  <option value="P2_HIGH">P2 · High</option>
                  <option value="P3_NORMAL">P3 · Normal</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description & Location</label>
                <textarea
                  rows={3}
                  placeholder="Detail room numbers, stalls, or specific requirement..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
