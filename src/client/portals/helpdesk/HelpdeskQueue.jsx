import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MetricCard } from '../../components/common/MetricCard';
import { useNotifications } from '../../context/NotificationContext';
import { LifeBuoy, Clock, CheckCircle2, AlertTriangle, Send } from 'lucide-react';

export const HelpdeskQueue = () => {
  const [tickets, setTickets] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [activeTab, setActiveTab] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [escalateModalOpen, setEscalateModalOpen] = useState(false);
  const [escalateTo, setEscalateTo] = useState('Super Admin');
  const [escalateReason, setEscalateReason] = useState('');
  const { addToast } = useNotifications();

  const loadData = async () => {
    try {
      const res = await api.listTickets({
        status: activeTab === 'RESOLVED' ? 'RESOLVED' : undefined,
        assignedToMe: activeTab === 'MINE' ? 'true' : undefined
      });
      setTickets(res.tickets);
      setMetrics(res.metrics);
      if (res.tickets.length > 0 && !selectedTicket) {
        loadTicketDetail(res.tickets[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTicketDetail = async (id) => {
    try {
      const detail = await api.getTicketDetails(id);
      setSelectedTicket(detail);
    } catch (e) {}
  };

  useEffect(() => {
    loadData();
  }, [activeTab, selectedCategory]);

  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim()) return;

    try {
      await api.addTicketResponse(selectedTicket.id, { message: replyMessage });
      setReplyMessage('');
      addToast('success', 'Response Added', 'Message appended to ticket timeline.');
      loadTicketDetail(selectedTicket.id);
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  const handleStatusChange = async (status) => {
    if (!selectedTicket) return;
    try {
      await api.updateTicketStatus(selectedTicket.id, { status });
      addToast('info', 'Status Updated', `Ticket marked as ${status.toLowerCase()}`);
      loadTicketDetail(selectedTicket.id);
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  const handleEscalate = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !escalateReason.trim()) return;

    try {
      await api.escalateTicket(selectedTicket.id, {
        escalateTo,
        reason: escalateReason,
        newPriority: 'P1_CRITICAL'
      });
      addToast('warning', 'Ticket Escalated', `Dispatched to ${escalateTo} queue.`);
      setEscalateModalOpen(false);
      setEscalateReason('');
      loadTicketDetail(selectedTicket.id);
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  const categories = [
    'ALL',
    'Registration',
    'Login & account',
    'Accommodation & facilities',
    'Schedule & venue',
    'Evaluation',
    'Technical',
    'General assistance'
  ];

  const filteredTickets =
    selectedCategory === 'ALL'
      ? tickets
      : tickets.filter((t) => t.category.toLowerCase().includes(selectedCategory.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Helpdesk Ticket Operations
        </h1>
        <p className="text-xs text-slate-500">Live ticket triage, participant response, and department escalations</p>
      </div>

      {/* KPI Cards */}
      {metrics && (
        <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricCard
            title="Open Tickets"
            value={metrics.open}
            subtitle="Needing initial response"
            icon={<Clock className="w-5 h-5 text-ncsc-teal" />}
            accent="teal"
          />
          <MetricCard
            title="In Progress"
            value={metrics.inProgress}
            subtitle="Under active investigation"
            icon={<LifeBuoy className="w-5 h-5 text-sky-800" />}
            accent="navy"
          />
          <MetricCard
            title="Escalated to Admin"
            value={metrics.escalated}
            subtitle="Critical priority flagged"
            icon={<AlertTriangle className="w-5 h-5 text-rose-600" />}
            accent="rose"
          />
          <MetricCard
            title="Resolved Today"
            value={metrics.resolvedToday}
            subtitle="Confirmed closed by user"
            icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
            accent="emerald"
          />
        </div>
      )}

      {/* Queue Layout: Left list + Right details pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 glass rounded-card p-4 space-y-3">
          {/* Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold gap-1">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${activeTab === 'ALL' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
            >
              All Queue
            </button>
            <button
              onClick={() => setActiveTab('MINE')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${activeTab === 'MINE' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
            >
              Assigned to Me
            </button>
            <button
              onClick={() => setActiveTab('ESCALATED')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${activeTab === 'ESCALATED' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
            >
              Escalated
            </button>
          </div>

          {/* Category Chips */}
          <div className="flex gap-1 overflow-x-auto pb-1 text-[11px] font-medium">
            {categories.slice(0, 5).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg border whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-ncsc-sun text-ncsc-ink border-ncsc-sun'
                    : 'bg-ncsc-paper text-slate-600 border-black/[0.07] hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Tickets List */}
          <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
            {filteredTickets.map((t) => (
              <div
                key={t.id}
                onClick={() => loadTicketDetail(t.id)}
                className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                  selectedTicket?.id === t.id
                    ? 'border-ncsc-teal bg-teal-50/40 '
                    : 'border-black/[0.04] hover:bg-ncsc-paper/70'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-mono font-semibold text-ncsc-teal">{t.id}</span>
                  <StatusBadge status={t.status} size="sm" />
                </div>
                <h4 className="font-semibold text-slate-900 mt-1 line-clamp-1">{t.subject}</h4>
                <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1">
                  <span>{t.category}</span>
                  <span className="font-semibold text-rose-600">{t.priority.replace(/_/g, ' ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Details Pane */}
        <div className="lg:col-span-7 glass rounded-card p-6 flex flex-col justify-between">
          {selectedTicket ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start border-b border-black/[0.04] pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-ncsc-teal">{selectedTicket.id}</span>
                  <h2 className="font-serif font-semibold text-lg text-slate-900 mt-1">{selectedTicket.subject}</h2>
                  <p className="text-xs text-slate-500">
                    Raised by: {selectedTicket.raisedBy?.fullName} ({selectedTicket.raisedBy?.role})
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEscalateModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Escalate
                  </button>
                  <button
                    onClick={() => handleStatusChange('RESOLVED')}
                    className="px-3 py-1.5 rounded-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink text-xs font-semibold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="p-3 bg-ncsc-paper rounded-xl border border-black/[0.04] text-xs text-slate-700 leading-relaxed">
                <strong>Description:</strong> {selectedTicket.description}
              </div>

              {/* Timeline Thread */}
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {selectedTicket.events?.map((ev) => (
                  <div key={ev.id} className="p-2.5 rounded-xl border border-black/[0.04] bg-white text-xs space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-700">
                        {ev.user?.fullName} ({ev.user?.role})
                      </span>
                      <span>{new Date(ev.createdAt).toLocaleTimeString()}</span>
                    </div>
                    {ev.message && <p className="text-slate-600">{ev.message}</p>}
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <form onSubmit={handleSendResponse} className="pt-3 border-t border-black/[0.04] flex gap-2">
                <input
                  type="text"
                  placeholder="Type investigation response or resolution update..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                />
                <button
                  type="submit"
                  className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            <div className="py-20 text-center text-slate-400 text-xs">
              Select a ticket from the queue to view thread
            </div>
          )}
        </div>
      </div>

      {/* Escalate Modal */}
      {escalateModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-md w-full p-6 space-y-4">
            <h3 className="font-serif font-semibold text-base text-rose-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Escalate Ticket {selectedTicket?.id}
            </h3>

            <form onSubmit={handleEscalate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Escalate Target Department / Authority
                </label>
                <select
                  value={escalateTo}
                  onChange={(e) => setEscalateTo(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="Super Admin">Super Administrator</option>
                  <option value="Hostel Chief Warden">Hostel Chief Warden</option>
                  <option value="Electrical Engineering Team">Electrical Engineering Team</option>
                  <option value="Chief Medical Officer">Chief Medical Officer</option>
                  <option value="Academic Committee">Academic Committee</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mandatory Escalation Reason *</label>
                <textarea
                  rows={3}
                  value={escalateReason}
                  onChange={(e) => setEscalateReason(e.target.value)}
                  placeholder="Explain why this requires senior department intervention..."
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEscalateModalOpen(false)}
                  className="flex-1 py-2 rounded-xl border border-black/[0.07] text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 transition-colors"
                >
                  Confirm Escalation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
