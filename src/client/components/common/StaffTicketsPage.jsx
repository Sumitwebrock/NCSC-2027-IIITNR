import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from './StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { LifeBuoy, Plus } from 'lucide-react';

export const StaffTicketsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Technical');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('P2_HIGH');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useNotifications();

  const loadTickets = async () => {
    try {
      const res = await api.listTickets();
      setTickets(res.tickets);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      const created = await api.createTicket({ category, subject, description, priority });
      addToast('success', 'Ticket Submitted', `Ticket ${created.id} sent to Helpdesk.`);
      setSubject('');
      setDescription('');
      loadTickets();
    } catch (err) {
      addToast('error', 'Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Help & Support Tickets</h1>
        <p className="text-xs text-slate-500">Raise operational or technical issues and track Helpdesk resolution</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-1 glass rounded-card p-5 space-y-3.5 text-xs">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy flex items-center gap-2">
            <Plus className="w-4 h-4 text-ncsc-teal" /> Raise a Ticket
          </h3>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-full border border-black/10 text-xs bg-white"
            >
              <option value="Technical">Technical</option>
              <option value="Registration">Registration</option>
              <option value="Evaluation">Evaluation</option>
              <option value="Accommodation & facilities">Accommodation & facilities</option>
              <option value="Schedule & venue">Schedule & venue</option>
              <option value="General assistance">General assistance</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-full border border-black/10 text-xs bg-white"
            >
              <option value="P1_CRITICAL">P1 Critical</option>
              <option value="P2_HIGH">P2 High</option>
              <option value="P3_NORMAL">P3 Normal</option>
              <option value="P4_LOW">P4 Low</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Subject *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. QR Scanner not connecting on Desk 2"
              className="w-full px-3 py-2 rounded-xl border border-black/10 text-xs"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Describe the Issue *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide station number, student ID, or error details..."
              className="w-full px-3 py-2 rounded-xl border border-black/10 text-xs"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-xs transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </form>

        <div className="lg:col-span-2 glass rounded-card p-5 space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-ncsc-teal" /> My Tickets
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Ticket</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Subject</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Loading...
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No tickets raised yet.
                    </td>
                  </tr>
                ) : (
                  tickets.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 px-3 font-mono font-semibold text-ncsc-teal">{t.id}</td>
                      <td className="py-2.5 px-3 text-slate-600">{t.category}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{t.subject}</td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">{new Date(t.updatedAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
