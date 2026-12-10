import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MetricCard } from '../../components/common/MetricCard';
import { useNotifications } from '../../context/NotificationContext';
import { UserManagementActions } from '../../components/common/UserManagementTools';
import { Users, Search, KeyRound, Bell, LifeBuoy, Send, CheckCircle2 } from 'lucide-react';

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [ops, setOps] = useState(null);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 50;
  const [loading, setLoading] = useState(true);
  const [resetModalUser, setResetModalUser] = useState(null);
  const [tempPassword, setTempPassword] = useState(null);
  const [resetting, setResetting] = useState(false);

  // Quick announcement panel (Slide 53)
  const [annAudience, setAnnAudience] = useState('ALL');
  const [annMessage, setAnnMessage] = useState('');
  const [publishing, setPublishing] = useState(false);
  const { addToast } = useNotifications();

  const loadUsers = async () => {
    try {
      const [data, opsRes] = await Promise.all([
        api.listUsersPaged({
          role: roleFilter,
          status: statusFilter,
          q,
          page: String(page),
          pageSize: String(PAGE_SIZE)
        }),
        api.getAdminOperations()
      ]);
      setUsers(data.users);
      setTotal(data.total);
      setOps(opsRes.metrics);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter, statusFilter, page]);

  const toggleDisabled = async (u) => {
    const disabling = u.status !== 'DISABLED';
    if (
      disabling &&
      !window.confirm(
        `Disable ${u.fullName} (${u.username})? They will be signed out and cannot log in until re-enabled.`
      )
    )
      return;
    try {
      await api.updateUser(u.id, { status: disabling ? 'DISABLED' : 'ACTIVE' });
      addToast('success', disabling ? 'Account disabled' : 'Account enabled', u.username);
      loadUsers();
    } catch (err) {
      addToast('error', 'Update failed', err.message);
    }
  };

  const handleResetPassword = async () => {
    if (!resetModalUser) return;
    setResetting(true);
    try {
      const res = await api.resetUserPassword(resetModalUser.id);
      setTempPassword(res.tempPassword);
      addToast('success', 'Password Reset Generated', `Temporary key issued for ${resetModalUser.username}`);
      loadUsers();
    } catch (err) {
      addToast('error', 'Reset Failed', err.message);
    } finally {
      setResetting(false);
    }
  };

  const handlePublishQuickNotice = async (e) => {
    e.preventDefault();
    if (!annMessage.trim()) return;
    setPublishing(true);
    try {
      await api.createAnnouncement({
        title: annMessage.slice(0, 48),
        message: annMessage,
        audience: annAudience,
        status: 'LIVE'
      });
      addToast('success', 'Announcement Published', 'Live notice delivered to target audience.');
      setAnnMessage('');
      loadUsers();
    } catch (err) {
      addToast('error', 'Failed', err.message);
    } finally {
      setPublishing(false);
    }
  };

  const pendingResets = users.filter((u) => u.mustChangePassword).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-[28px] md:text-[32px] leading-[1.12] font-normal tracking-tight text-ncsc-ink">
            User <span className="font-bold text-ncsc-orchid">accounts</span>
          </h1>
          <p className="text-xs text-slate-500">
            Create, import, disable and reset staff & student accounts, and broadcast quick notices
          </p>
        </div>
        <UserManagementActions onChanged={loadUsers} />
      </div>

      {/* Top 4 KPIs (Slide 53) */}
      <div className="stagger grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          title="Accounts"
          value={total}
          subtitle="Matching current filter"
          icon={<Users className="w-5 h-5 text-ncsc-teal" />}
          accent="teal"
        />
        <MetricCard
          title="Password Resets Pending"
          value={pendingResets}
          subtitle="Must change at sign-in"
          icon={<KeyRound className="w-5 h-5 text-ncsc-amber" />}
          accent="amber"
        />
        <MetricCard
          title="Live Announcements"
          value={ops?.liveAnnouncements ?? 3}
          subtitle="Active notices"
          icon={<Bell className="w-5 h-5 text-emerald-600" />}
          accent="emerald"
        />
        <MetricCard
          title="Open Tickets"
          value={ops?.openTickets ?? 0}
          subtitle="Helpdesk queue"
          icon={<LifeBuoy className="w-5 h-5 text-ncsc-navy" />}
          accent="navy"
        />
      </div>

      {/* Split Content Matching Slide 53 */}
      <div className="grid grid-cols-1 2xl:grid-cols-12 gap-6">
        {/* Left Users Table */}
        <div className="2xl:col-span-8 space-y-4 min-w-0">
          <div className="glass rounded-card p-3 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search users..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setPage(1);
                    loadUsers();
                  }
                }}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-black/[0.07] text-xs focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-full border border-black/[0.07] text-xs bg-white text-slate-700"
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Admins</option>
              <option value="MENTOR">State Mentors</option>
              <option value="REG_DESK">Registration Desks</option>
              <option value="JUDGE">Judges</option>
              <option value="HELPDESK">Helpdesk Staff</option>
              <option value="VOLUNTEER">Volunteers</option>
              <option value="STUDENT">Students</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-full border border-black/[0.07] text-xs bg-white text-slate-700"
            >
              <option value="ALL">Any status</option>
              <option value="ACTIVE">Active</option>
              <option value="DISABLED">Disabled</option>
            </select>

            <button
              onClick={loadUsers}
              className="bg-ncsc-sun text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs hover:brightness-95"
            >
              Search
            </button>
          </div>

          <div className="glass rounded-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
                  <tr>
                    <th className="py-3 px-3">Name</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3 hidden xl:table-cell">State</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 hidden xl:table-cell">Last login</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        Loading user accounts...
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="hover:bg-ncsc-paper/70">
                        <td className="py-3 px-3">
                          <p className="font-semibold text-slate-800 truncate max-w-[180px]">{u.fullName}</p>
                          <p className="font-mono text-[11px] text-slate-400">{u.username}</p>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{u.role.replace(/_/g, ' ')}</td>
                        <td className="py-3 px-3 text-slate-600 hidden xl:table-cell">{u.state?.name || '—'}</td>
                        <td className="py-3 px-3">
                          <StatusBadge
                            status={
                              u.status === 'DISABLED' ? 'Disabled' : u.mustChangePassword ? 'Reset requested' : 'Active'
                            }
                            size="sm"
                          />
                        </td>
                        <td className="py-3 px-3 text-slate-400 hidden xl:table-cell">
                          {u.lastLogin
                            ? new Date(u.lastLogin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : '—'}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setResetModalUser(u);
                                setTempPassword(null);
                              }}
                              className="h-8 px-3 rounded-full bg-white hover:bg-ncsc-sun-soft text-ncsc-ink font-medium text-[12px]"
                              title="Reset password"
                            >
                              Reset
                            </button>
                            {u.role !== 'SUPER_ADMIN' && (
                              <button
                                onClick={() => toggleDisabled(u)}
                                className={`h-8 px-3 rounded-full font-medium text-[12px] ${u.status === 'DISABLED' ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}
                              >
                                {u.status === 'DISABLED' ? 'Enable' : 'Disable'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              {total === 0
                ? 'No accounts'
                : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total}`}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 rounded-lg border border-black/[0.07] bg-white disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page * PAGE_SIZE >= total}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 rounded-lg border border-black/[0.07] bg-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Panels (Slide 53) */}
        <div className="2xl:col-span-4 space-y-4 grid md:grid-cols-2 2xl:grid-cols-1 gap-4 [&>*]:!mt-0">
          <form onSubmit={handlePublishQuickNotice} className="glass rounded-card p-5 space-y-3 text-xs">
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">New announcement</h3>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Audience</label>
              <select
                value={annAudience}
                onChange={(e) => setAnnAudience(e.target.value)}
                className="w-full px-3 py-2 rounded-full border border-black/10 bg-white text-xs"
              >
                <option value="ALL">All participants</option>
                <option value="STUDENTS">Students only</option>
                <option value="MENTORS">State mentors</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="Prize distribution moved to 16:30, main auditorium."
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
              required
            />
            <button
              type="submit"
              disabled={publishing}
              className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> {publishing ? 'Publishing...' : 'Publish'}
            </button>
          </form>

          <div className="glass rounded-card p-5 space-y-2.5 text-xs">
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Operational activity</h3>
            <div className="flex justify-between py-1.5 border-b border-black/[0.04]">
              <span className="text-slate-500">Check-ins today</span>
              <strong className="text-slate-900">
                {ops?.checkedIn ?? 0} / {ops?.totalStudents ?? 0}
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-black/[0.04]">
              <span className="text-slate-500">Evaluations complete</span>
              <strong className="text-emerald-700">{ops?.evaluationsCompleted ?? 0}</strong>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Tickets open</span>
              <strong className="text-ncsc-amber">{ops?.openTickets ?? 0}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Password Modal (Slide 54) */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-sm w-full p-6 space-y-4">
            <h3 className="font-serif font-semibold text-base text-ncsc-navy flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-ncsc-teal" />
              Reset password · {resetModalUser.fullName}
            </h3>

            {!tempPassword ? (
              <div className="space-y-3 text-xs text-slate-600">
                <div className="p-3 bg-ncsc-paper border border-black/[0.07] rounded-full space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Generate a temporary password</span>
                    <CheckCircle2 className="w-4 h-4 text-ncsc-teal" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Ask user to change it at next sign-in</span>
                    <CheckCircle2 className="w-4 h-4 text-ncsc-teal" />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setResetModalUser(null)}
                    className="flex-1 py-2 rounded-xl border border-black/[0.07] text-slate-600 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleResetPassword}
                    disabled={resetting}
                    className="flex-1 py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold hover:brightness-95"
                  >
                    {resetting ? 'Generating...' : 'Reset password'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs text-center">
                <div className="p-4 bg-ncsc-mint-soft border border-transparent rounded-xl space-y-1">
                  <span className="text-[11px] text-emerald-800 font-semibold">Temporary password</span>
                  <p className="font-mono text-xl font-black text-emerald-900 select-all">{tempPassword}</p>
                </div>
                <button
                  onClick={() => setResetModalUser(null)}
                  className="w-full py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
