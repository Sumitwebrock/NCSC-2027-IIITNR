import { BulkImportModal } from '../../components/common/UserManagementTools';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Search, Download, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';

export const MentorStudents = () => {
  const [students, setStudents] = useState([]);
  const [stateName, setStateName] = useState('');
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [importOpen, setImportOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function loadStudents() {
      try {
        const res = await api.getMyStudents();
        setStudents(res.students);
        setStateName(res.state.name);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStudents();
  }, [reloadKey]);

  const filtered = students.filter((s) => {
    const matchesQ =
      !q ||
      s.fullName.toLowerCase().includes(q.toLowerCase()) ||
      s.participantId.toLowerCase().includes(q.toLowerCase()) ||
      s.school.toLowerCase().includes(q.toLowerCase()) ||
      (s.project?.title && s.project.title.toLowerCase().includes(q.toLowerCase()));

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'CHECKED_IN' && !!s.checkedInAt) ||
      (statusFilter === 'NOT_CHECKED_IN' && !s.checkedInAt) ||
      s.registrationStatus === statusFilter;

    return matchesQ && matchesStatus;
  });

  const exportToExcel = () => {
    const rows = filtered.map((s) => ({
      'Participant ID': s.participantId,
      'Full Name': s.fullName,
      School: s.school,
      Class: s.studentClass,
      'Guardian Phone': s.guardianPhone,
      'Registration Status': s.registrationStatus,
      'Checked In': s.checkedInAt ? 'Yes' : 'No',
      Hostel: `${s.hostelBlock || ''} ${s.hostelRoom || ''}`,
      'Project Title': s.project?.title || '',
      Category: s.project?.category || ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    XLSX.writeFile(workbook, `NCSC_${stateName}_Students.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">State Student Roster</h1>
          <p className="text-xs text-slate-500">
            Registered contingent for {stateName} ({filtered.length} students displayed)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-2 border border-black/10 bg-white text-slate-700 font-semibold px-4 py-2 rounded-full text-xs"
          >
            <Upload className="w-4 h-4" /> Import students (Excel)
          </button>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            <Download className="w-4 h-4" /> Export Roster (Excel)
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass rounded-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by student name, participant ID, school or project..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-black/[0.07] text-xs focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-full border border-black/[0.07] text-xs focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white text-slate-700"
        >
          <option value="ALL">All Statuses</option>
          <option value="CHECKED_IN">Checked In on Campus</option>
          <option value="NOT_CHECKED_IN">Not Checked In</option>
          <option value="PRE_REGISTERED">Pre-Registered by Mentor</option>
          <option value="PENDING">Pending Verification</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-4">Student & School</th>
                <th className="py-3 px-4">Project & Category</th>
                <th className="py-3 px-4">Check-in Status</th>
                <th className="py-3 px-4">Evaluation</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Loading roster records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No matching student records found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal whitespace-nowrap">
                      {s.participantId}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{s.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-xs">
                        {s.studentClass} · {s.school}
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-semibold text-slate-800 truncate" title={s.project?.title}>
                        {s.project?.title || 'No Project Registered'}
                      </p>
                      <p className="text-[11px] text-ncsc-teal font-medium">{s.project?.category || 'General'}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={s.checkedInAt ? 'Checked In' : 'Not Checked In'} size="sm" />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[11px] text-slate-600 font-medium">
                        {s.project?.panel?.name ? 'Allocated' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <Link to={`/mentor/students/${s.id}`} className="text-ncsc-teal hover:underline font-semibold">
                        View Profile
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {importOpen && (
        <BulkImportModal
          mode="students"
          onClose={() => setImportOpen(false)}
          onDone={() => setReloadKey((k) => k + 1)}
        />
      )}
    </div>
  );
};
