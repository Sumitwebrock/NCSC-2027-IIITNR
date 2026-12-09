import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { State } from '../../types';
import { Download, FileText, Printer } from 'lucide-react';
import * as XLSX from 'xlsx';

export const AdminReports: React.FC = () => {
  const [states, setStates] = useState<State[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.listStatesAndMentors();
        setStates(res.states);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleExport = () => {
    const rows = states.map((s) => ({
      'State Code': s.code,
      'State Name': s.name,
      'Assigned Mentor': s.mentor?.fullName || 'Unassigned',
      'Total Delegated Students': s.totalStudents || 0,
      'Checked In on Campus': s.checkedInStudents || 0,
      'Pending Check-In': (s.totalStudents || 0) - (s.checkedInStudents || 0)
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'State_Registration');
    XLSX.writeFile(wb, 'NCSC_National_Registration_Summary.xlsx');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">Operational & Registration Reports</h1>
          <p className="text-xs text-slate-500">Official cross-state contingent registration and arrival reconciliation</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            <Download className="w-4 h-4" /> Export Master Summary (Excel)
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            <Printer className="w-4 h-4" /> Print PDF
          </button>
        </div>
      </div>

      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">State Code</th>
                <th className="py-3 px-4">State / UT Name</th>
                <th className="py-3 px-4">State Mentor</th>
                <th className="py-3 px-4 text-center">Enrolled Cohort</th>
                <th className="py-3 px-4 text-center">Checked In</th>
                <th className="py-3 px-4 text-center">Pending Arrival</th>
                <th className="py-3 px-4 text-right">Completion %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {states.map((s) => {
                const total = s.totalStudents || 0;
                const checked = s.checkedInStudents || 0;
                const pending = total - checked;
                const pct = total > 0 ? Math.round((checked / total) * 100) : 0;

                return (
                  <tr key={s.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal">{s.code}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{s.name}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {s.mentor?.fullName ? (
                        <span className="text-slate-800">{s.mentor.fullName}</span>
                      ) : (
                        <span className="text-rose-600 font-semibold italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-slate-900">{total}</td>
                    <td className="py-3 px-4 text-center text-emerald-700 font-semibold">{checked}</td>
                    <td className="py-3 px-4 text-center text-amber-700 font-medium">{pending}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-700">
                      {pct}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
