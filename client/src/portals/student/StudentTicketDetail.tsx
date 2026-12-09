import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Ticket } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNotifications } from '../../context/NotificationContext';
import { ArrowLeft, Clock, Send, CheckCircle2, RotateCcw, User, Shield } from 'lucide-react';

export const StudentTicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useNotifications();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [responseMsg, setResponseMsg] = useState('');
  const [sending, setSending] = useState(false);

  const loadTicket = async () => {
    if (!id) return;
    try {
      const data = await api.getTicketDetails(id);
      setTicket(data);
    } catch (err: any) {
      addToast('error', 'Error', err.message);
      navigate('/student/help');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTicket();
  }, [id]);

  const handleSendResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !responseMsg.trim()) return;
    setSending(true);
    try {
      await api.addTicketResponse(id, { message: responseMsg });
      setResponseMsg('');
      loadTicket();
      addToast('success', 'Message Sent', 'Your update was added to the thread.');
    } catch (err: any) {
      addToast('error', 'Error', err.message);
    } finally {
      setSending(false);
    }
  };

  const handleUpdateStatus = async (status: 'CLOSED' | 'OPEN') => {
    if (!id) return;
    try {
      await api.updateTicketStatus(id, {
        status,
        resolutionNote: status === 'CLOSED' ? 'Confirmed resolved by participant.' : 'Reopened by participant.'
      });
      addToast('info', 'Status Updated', `Ticket marked as ${status.toLowerCase()}.`);
      loadTicket();
    } catch (err: any) {
      addToast('error', 'Error', err.message);
    }
  };

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading ticket thread...</div>;
  if (!ticket) return <div className="py-20 text-center text-xs text-slate-500">Ticket not found</div>;

  return (
    <div className="space-y-4">
      <button
        onClick={() => navigate('/student/help')}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Helpdesk
      </button>

      {/* Ticket Header Card */}
      <div className="glass rounded-card p-5 space-y-3">
        <div className="flex justify-between items-start">
          <span className="font-mono text-xs font-semibold text-ncsc-teal bg-ncsc-mint-soft px-2 py-0.5 rounded border border-teal-100">
            {ticket.id}
          </span>
          <StatusBadge status={ticket.status} />
        </div>

        <h2 className="font-serif font-semibold text-base text-slate-900 leading-tight">
          {ticket.subject}
        </h2>

        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-black/[0.04]">
          <div>
            <span className="text-slate-400 block text-[11px]">Category:</span>
            <span className="font-semibold text-slate-800">{ticket.category}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Priority:</span>
            <span className="font-semibold text-rose-600">{ticket.priority.replace(/_/g, ' ')}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Assigned Team:</span>
            <span className="font-semibold text-slate-800">{ticket.assignedToTeam}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Raised On:</span>
            <span className="font-semibold text-slate-800">{new Date(ticket.createdAt).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Conversation Thread / Events */}
      <div className="glass rounded-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-xs text-slate-400">
          Activity & Response Timeline
        </h3>

        <div className="space-y-3">
          {ticket.events?.map((ev) => {
            const isStaff = ev.user?.role !== 'STUDENT';
            return (
              <div
                key={ev.id}
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  isStaff
                    ? 'bg-blue-50/50 border-transparent text-slate-800'
                    : 'bg-ncsc-paper border-black/[0.04] text-slate-800'
                }`}
              >
                <div className="flex justify-between items-center text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    {ev.user?.fullName} ({ev.user?.role?.replace(/_/g, ' ')})
                  </span>
                  <span>{new Date(ev.createdAt).toLocaleTimeString()}</span>
                </div>
                {ev.message && <p className="leading-relaxed text-slate-700">{ev.message}</p>}
              </div>
            );
          })}
        </div>

        {/* Reply Box */}
        {ticket.status !== 'CLOSED' && (
          <form onSubmit={handleSendResponse} className="pt-3 border-t border-black/[0.04] space-y-2">
            <textarea
              rows={2}
              placeholder="Type your response or question here..."
              value={responseMsg}
              onChange={(e) => setResponseMsg(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              required
            />
            <button
              type="submit"
              disabled={sending}
              className="w-full flex items-center justify-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2 rounded-xl text-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>

      {/* Resolution Confirmation Card */}
      <div className="bg-ncsc-paper rounded-2xl p-4 border border-black/[0.07] text-xs space-y-3">
        <h4 className="font-semibold text-slate-800">Is your issue resolved?</h4>
        <div className="flex gap-2">
          {ticket.status !== 'CLOSED' ? (
            <button
              onClick={() => handleUpdateStatus('CLOSED')}
              className="flex-1 flex items-center justify-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2 rounded-xl transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" /> Yes, Close Ticket
            </button>
          ) : (
            <button
              onClick={() => handleUpdateStatus('OPEN')}
              className="flex-1 flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> No, Reopen Ticket
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
