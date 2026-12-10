import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Search, Plus, CheckCircle2 } from 'lucide-react';

export const RegDeskSearch = () => {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async () => {
    setLoading(true);
    try {
      const data = await api.searchParticipants({ q, status });
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
            Search & Verify Participant
          </h1>
          <p className="text-xs text-slate-500">
            Locate pre-registered student records, verify credentials, and issue identity kit
          </p>
        </div>
        <Link
          to="/regdesk/new"
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> New Student Registration
        </Link>
      </div>

      {/* Search Input Box */}
      <div className="glass rounded-card p-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search participant ID (e.g. NCSC-CG-0142), student name, or school..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white text-slate-700 focus:border-ncsc-ink"
        >
          <option value="">All Statuses</option>
          <option value="PRE_REGISTERED">Pre-Registered by Mentor</option>
          <option value="REGISTERED">Verified & Registered</option>
          <option value="PENDING">Pending Verification</option>
        </select>

        <button
          onClick={handleSearch}
          className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs transition-colors"
        >
          Search
        </button>
      </div>

      {/* Results Table */}
      <div className="glass rounded-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-4">Student & School</th>
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-4">Record Status</th>
                <th className="py-3 px-4">Physical Check-in</th>
                <th className="py-3 px-4 text-right">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Searching records...
                  </td>
                </tr>
              ) : results.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center space-y-2">
                    <p className="text-slate-500 font-semibold">Student record not found in system.</p>
                    <p className="text-[11px] text-slate-400">
                      Create only if not found in database to avoid duplicate participant cards.
                    </p>
                    <Link
                      to="/regdesk/new"
                      className="inline-block mt-2 bg-ncsc-sun text-ncsc-ink font-semibold px-4 py-1.5 rounded-full text-xs"
                    >
                      + Create New Registration
                    </Link>
                  </td>
                </tr>
              ) : (
                results.map((s) => (
                  <tr key={s.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal">{s.participantId}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{s.fullName}</p>
                      <p className="text-[11px] text-slate-500">
                        {s.studentClass} · {s.school}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">{s.state?.name}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={s.registrationStatus} size="sm" />
                    </td>
                    <td className="py-3 px-4">
                      {s.checkedInAt ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Checked In
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Not Checked In</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to="/regdesk/checkin"
                        className="bg-ncsc-mint-soft hover:bg-ncsc-sun hover:text-ncsc-ink text-ncsc-teal font-semibold px-3 py-1.5 rounded-lg border border-teal-200 transition-colors inline-block"
                      >
                        Verify & Check In
                      </Link>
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
