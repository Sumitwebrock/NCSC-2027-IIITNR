import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Student } from '../../types';
import { Download, FileText, Printer } from 'lucide-react';
import * as XLSX from 'xlsx';

export const MentorReports: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [stateName, setStateName] = useState('');
  const [reportType, setReportType] = useState<'ALL' | 'CHECKIN' | 'EVALUATION'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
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
    loadData();
  }, []);

  const handleExportExcel = () => {
    const rows = students.map((s) => ({
      'Participant ID': s.participantId,
      'Name': s.fullName,
      'School': s.school,
      'Class': s.studentClass,
      'Status': s.registrationStatus,
      'Checked In At': s.checkedInAt || 'Not Checked In',
      'Hostel': `${s.hostelBlock || ''} ${s.hostelRoom || ''}`,
      'Project': s.project?.title || '',
      'Category': s.project?.category || ''
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, `NCSC_${stateName}_Report.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Official Delegation Reports</h1>
          <p className="text-xs text-slate-500">Generate, print, and export state reports for {stateName}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            <Download className="w-4 h-4" /> Download Excel
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            <Printer className="w-4 h-4" /> Print PDF Report
          </button>
        </div>
      </div>

      {/* Report Filter Switcher */}
      <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-semibold max-w-md">
        <button
          onClick={() => setReportType('ALL')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            reportType === 'ALL' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          Complete Roster
        </button>
        <button
          onClick={() => setReportType('CHECKIN')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            reportType === 'CHECKIN' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          Check-In Report
        </button>
        <button
          onClick={() => setReportType('EVALUATION')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            reportType === 'EVALUATION' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          Evaluation Roster
        </button>
      </div>

      {/* Live Preview Table */}
      <div className="glass rounded-card p-6 space-y-4">
        <div className="border-b border-black/[0.04] pb-3 flex justify-between items-end">
          <div>
            <h3 className="font-serif font-semibold text-base text-ncsc-navy">
              National Child Science Congress 2026 · {stateName} Delegation
            </h3>
            <p className="text-xs text-slate-500">Official Report Sheet · Host: IIIT Naya Raipur</p>
          </div>
          <span className="text-xs font-mono font-semibold text-ncsc-teal">
            Total Students: {students.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper text-slate-500 font-semibold border-b border-black/[0.07]">
              <tr>
                <th className="py-2.5 px-3">Participant ID</th>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">School / City</th>
                <th className="py-2.5 px-3">Project Title</th>
                <th className="py-2.5 px-3">Hostel</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 px-3 font-mono font-semibold text-ncsc-teal">{s.participantId}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{s.fullName}</td>
                  <td className="py-2.5 px-3 text-slate-500">{s.school}</td>
                  <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate">{s.project?.title || '—'}</td>
                  <td className="py-2.5 px-3 text-slate-600">{s.hostelBlock || 'Unallocated'}</td>
                  <td className="py-2.5 px-3 font-medium text-emerald-700">
                    {s.checkedInAt ? 'Checked In' : 'Registered'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
