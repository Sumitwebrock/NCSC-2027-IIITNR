import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Download, Search } from 'lucide-react';
import * as XLSX from 'xlsx';

export const SuperAdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getAuditLogs({
        role: roleFilter,
        action: actionFilter
      });
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [roleFilter]);

  const handleExport = () => {
    const rows = logs.map((l) => ({
      Timestamp: new Date(l.timestamp).toLocaleString(),
      User: l.user?.username || 'System',
      Role: l.role,
      Action: l.action,
      Record: l.record,
      Details: l.details,
      IP: l.ipAddress || '127.0.0.1'
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'AuditLogs');
    XLSX.writeFile(wb, `NCSC_Audit_Trail_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
            Immutable Security Audit Logs
          </h1>
          <p className="text-xs text-slate-500">
            Append-only forensic log of all registrations, check-ins, score locks, resets, and setting changes
          </p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
        >
          <Download className="w-4 h-4" /> Export Audit Trail
        </button>
      </div>

      {/* Filters */}
      <div className="glass rounded-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Filter by action type (e.g. CHECK_IN, SCORE_SUBMITTED, PASSWORD)..."
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadLogs()}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-black/[0.07] text-xs focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 rounded-full border border-black/[0.07] text-xs focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white text-slate-700"
        >
          <option value="ALL">All Roles</option>
          <option value="SUPER_ADMIN">Super Admin</option>
          <option value="ADMIN">Admin</option>
          <option value="REG_DESK">Registration Desk</option>
          <option value="JUDGE">Judges</option>
          <option value="MENTOR">State Mentors</option>
          <option value="HELPDESK">Helpdesk</option>
          <option value="STUDENT">Students</option>
        </select>

        <button onClick={loadLogs} className="bg-ncsc-sun text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs">
          Apply Filter
        </button>
      </div>

      {/* Table */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor & Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Record</th>
                <th className="py-3 px-4">Metadata / IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Loading audit logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No audit entries matching criteria.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-slate-800 block">{log.user?.username || 'System'}</span>
                      <span className="text-[11px] font-semibold text-ncsc-teal">{log.role}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] font-semibold text-ncsc-navy">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{log.record}</td>
                    <td
                      className="py-3 px-4 text-slate-500 font-mono text-[11px] max-w-sm truncate"
                      title={log.details}
                    >
                      {log.details} ({log.ipAddress || '127.0.0.1'})
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
