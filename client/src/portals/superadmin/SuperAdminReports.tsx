import React, { useState } from 'react';
import { api } from '../../services/api';
import { Download, Printer, FileText, Award, Users, LifeBuoy, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';

export const SuperAdminReports: React.FC = () => {
  const [downloading, setDownloading] = useState<string | null>(null);

  const reportTypes = [
    {
      id: 'states',
      title: 'Participants by State & UT',
      desc: 'Complete breakdown of 35 states/UTs with assigned mentors, total students, and check-ins.',
      icon: <Users className="w-5 h-5 text-ncsc-teal" />
    },
    {
      id: 'reg',
      title: 'Registration & Physical Check-In Summary',
      desc: 'Desk-by-desk onboarding counts, pending verifications, and gate arrival timestamps.',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />
    },
    {
      id: 'eval',
      title: 'Evaluation Completion & Panel Progress',
      desc: 'Panel-wise submitted vs draft evaluation metrics across Panels A through E.',
      icon: <Award className="w-5 h-5 text-fuchsia-800" />
    },
    {
      id: 'results',
      title: 'Final Approved National Results',
      desc: 'Official project rankings, grades, and medal recipients (accessible post Super Admin approval).',
      icon: <Award className="w-5 h-5 text-ncsc-amber" />
    },
    {
      id: 'tickets',
      title: 'Helpdesk Tickets & Escalation SLA Report',
      desc: 'Full log of tickets raised, resolution time, priority P1–P4 metrics, and escalations.',
      icon: <LifeBuoy className="w-5 h-5 text-rose-600" />
    },
    {
      id: 'workshops',
      title: 'Workshops & Masterclasses Registrations',
      desc: 'Attendee rosters, waitlists, and attendance QR scan tracking per event.',
      icon: <Calendar className="w-5 h-5 text-sky-800" />
    },
    {
      id: 'users',
      title: 'Platform Staff & User Accounts',
      desc: 'Active admins, mentors, judges, registration desks, and password reset status.',
      icon: <Users className="w-5 h-5 text-slate-600" />
    },
    {
      id: 'mentors',
      title: 'Mentor-Wise Contingent Summary',
      desc: 'State mentor engagement, pre-registrations created, and contingent announcements.',
      icon: <Users className="w-5 h-5 text-indigo-600" />
    },
    {
      id: 'audit',
      title: 'System Security & Audit Activity Trail',
      desc: 'Immutable append-only audit logs for all system actions, score locks, and settings edits.',
      icon: <ShieldCheck className="w-5 h-5 text-ncsc-navy" />
    }
  ];

  const handleExportExcel = async (id: string, title: string) => {
    setDownloading(id);
    try {
      let rows: any[] = [];
      if (id === 'states' || id === 'reg' || id === 'mentors') {
        const res = await api.listStatesAndMentors();
        rows = res.states.map((s: any) => ({
          Code: s.code,
          State: s.name,
          Mentor: s.mentor?.fullName || 'Unassigned',
          TotalStudents: s.totalStudents,
          CheckedIn: s.checkedInStudents
        }));
      } else if (id === 'tickets') {
        const res = await api.listTickets();
        rows = res.tickets.map((t: any) => ({
          TicketID: t.id,
          Category: t.category,
          Priority: t.priority,
          Status: t.status,
          Subject: t.subject,
          EscalatedTo: t.escalatedTo || 'None'
        }));
      } else if (id === 'audit') {
        const res = await api.getAuditLogs();
        rows = res.map((l: any) => ({
          Timestamp: l.timestamp,
          Role: l.role,
          Action: l.action,
          Record: l.record,
          Details: l.details
        }));
      } else {
        const res = await api.searchParticipants();
        rows = res.map((s: any) => ({
          ParticipantID: s.participantId,
          FullName: s.fullName,
          School: s.school,
          State: s.state?.name,
          Status: s.registrationStatus,
          CheckedIn: s.checkedInAt ? 'Yes' : 'No',
          Project: s.project?.title
        }));
      }

      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'NCSC_Report');
      XLSX.writeFile(wb, `NCSC_2026_${title.replace(/\s+/g, '_')}.xlsx`);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Master Analytics & Official Reports</h1>
        <p className="text-xs text-slate-500">Download authoritative national reports in Excel and PDF formats</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((r) => (
          <div key={r.id} className="glass rounded-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-full bg-ncsc-paper border border-black/[0.04] flex items-center justify-center">
                {r.icon}
              </div>
              <h3 className="font-serif font-semibold text-sm text-ncsc-navy leading-tight">{r.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{r.desc}</p>
            </div>

            <div className="pt-3 border-t border-black/[0.04] flex gap-2">
              <button
                onClick={() => handleExportExcel(r.id, r.title)}
                disabled={downloading === r.id}
                className="flex-1 flex items-center justify-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2 rounded-xl text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                {downloading === r.id ? 'Exporting...' : 'Excel (.xlsx)'}
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-black/[0.07] hover:bg-ncsc-paper text-slate-700 font-semibold text-xs transition-colors"
              >
                <Printer className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
