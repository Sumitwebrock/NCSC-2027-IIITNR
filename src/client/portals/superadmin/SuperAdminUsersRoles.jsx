import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { GraduationCap, Plus } from 'lucide-react';
import { AddStudentModal } from '../../components/common/UserManagementTools';

export const SuperAdminUsersRoles = () => {
  const [activeTab, setActiveTab] = useState('PERMS');
  const [permissions, setPermissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreateAdminModal, setShowCreateAdminModal] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const { addToast } = useNotifications();

  // Create Staff Form
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminFullName, setNewAdminFullName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('ADMIN');
  const [createdKey, setCreatedKey] = useState(null);

  const roles = ['STUDENT', 'MENTOR', 'REG_DESK', 'VOLUNTEER', 'JUDGE', 'HELPDESK', 'ADMIN', 'SUPER_ADMIN'];

  const permissionKeys = [
    { key: 'view_profile_id_qr', label: 'View Profile, ID Card & QR' },
    { key: 'register_verify_students', label: 'Register & Verify Students' },
    { key: 'mark_check_in', label: 'Mark Physical Check-In' },
    { key: 'view_project_details', label: 'View Project Dossiers' },
    { key: 'enter_scores_remarks', label: 'Enter Scores & Remarks' },
    { key: 'track_evaluation_status', label: 'Track Evaluation Status' },
    { key: 'raise_tickets', label: 'Raise Support Tickets' },
    { key: 'resolve_escalate_tickets', label: 'Resolve & Escalate Tickets' },
    { key: 'publish_announcements', label: 'Publish Announcements' },
    { key: 'manage_users_passwords', label: 'Manage Users & Reset Keys' },
    { key: 'configure_system_roles', label: 'Configure Roles & Settings' },
    { key: 'create_manage_events', label: 'Create & Manage Events' },
    { key: 'register_workshops', label: 'Register for Workshops' },
    { key: 'view_reports', label: 'View Operational Reports' },
    { key: 'view_audit_logs', label: 'Inspect Security Audit Logs' }
  ];

  const loadData = async () => {
    try {
      const [pRes, uRes] = await Promise.all([api.getRolePermissions(), api.listUsers()]);
      setPermissions(pRes);
      setUsers(uRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const isAllowed = (role, key) => {
    if (role === 'SUPER_ADMIN') return true;
    const found = permissions.find((p) => p.role === role && p.permissionKey === key);
    return found ? found.allowed : false;
  };

  const handleTogglePermission = async (role, key, current) => {
    if (role === 'SUPER_ADMIN') return; // Super admin always has all permissions
    try {
      await api.updateRolePermission({
        role,
        permissionKey: key,
        allowed: !current
      });
      // Local state update
      setPermissions((prev) =>
        prev.map((p) => (p.role === role && p.permissionKey === key ? { ...p, allowed: !current } : p))
      );
      addToast('info', 'Permission Updated', `${role}: ${key} -> ${!current}`);
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!newAdminUsername.trim() || !newAdminFullName.trim()) return;

    try {
      const res = await api.createAdminUser({
        username: newAdminUsername.trim(),
        fullName: newAdminFullName.trim(),
        email: newAdminEmail.trim() || undefined,
        phone: newAdminPhone.trim() || undefined,
        role: newStaffRole
      });
      setCreatedKey(res.initialPassword);
      addToast('success', 'Admin Account Created', `Temporary password generated for ${res.user.username}`);
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
            Roles & Permissions Management
          </h1>
          <p className="text-xs text-slate-500">Fine-grained access matrix editor and administrative governance</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowAddStudent(true)}
            className="flex items-center gap-1.5 bg-ncsc-ink text-white font-semibold px-4 py-2 rounded-full text-xs"
          >
            <GraduationCap className="w-4 h-4" /> Add student
          </button>
          <button
            onClick={() => {
              setShowCreateAdminModal(true);
              setCreatedKey(null);
              setNewAdminUsername('');
              setNewAdminFullName('');
            }}
            className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Administrator Account
          </button>
        </div>
      </div>
      {showAddStudent && <AddStudentModal onClose={() => setShowAddStudent(false)} onCreated={() => {}} />}

      {/* Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-semibold max-w-md">
        <button
          onClick={() => setActiveTab('PERMS')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${activeTab === 'PERMS' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
        >
          Permissions Matrix
        </button>
        <button
          onClick={() => setActiveTab('ADMINS')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${activeTab === 'ADMINS' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
        >
          Admin Accounts
        </button>
        <button
          onClick={() => setActiveTab('ALL_USERS')}
          className={`flex-1 py-1.5 rounded-xl transition-all ${activeTab === 'ALL_USERS' ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
        >
          All Platform Users ({users.length})
        </button>
      </div>

      {/* TAB 1: Dynamic RBAC Grid */}
      {activeTab === 'PERMS' && (
        <div className="glass rounded-card overflow-hidden">
          <div className="p-4 border-b border-black/[0.04] bg-ncsc-paper flex justify-between items-center text-xs">
            <span className="font-serif font-semibold text-slate-800">
              Configurable Access Matrix (Click checkboxes to dynamically update server permissions)
            </span>
            <span className="text-slate-500 text-[11px]">Default matrix seeded to proposal specification</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Capability / Action</th>
                  {roles.map((r) => (
                    <th key={r} className="py-3 px-3 text-center">
                      <span className="block text-[11px] text-slate-400 font-normal">Role</span>
                      {r.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {permissionKeys.map((cap) => (
                  <tr key={cap.key} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 font-semibold text-slate-800">{cap.label}</td>
                    {roles.map((r) => {
                      const allowed = isAllowed(r, cap.key);
                      const isSuper = r === 'SUPER_ADMIN';

                      return (
                        <td key={r} className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={allowed}
                            disabled={isSuper}
                            onChange={() => handleTogglePermission(r, cap.key, allowed)}
                            className="w-4 h-4 text-ncsc-teal rounded focus:ring-ncsc-ink/10 cursor-pointer disabled:cursor-not-allowed"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Admins */}
      {activeTab === 'ADMINS' && (
        <div className="glass rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Role Scope</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {users
                  .filter((u) => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN')
                  .map((adm) => (
                    <tr key={adm.id} className="hover:bg-ncsc-paper/70">
                      <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal">{adm.username}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{adm.fullName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 font-semibold text-slate-800">
                          {adm.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{adm.email || '—'}</td>
                      <td className="py-3 px-4 text-slate-600">{adm.phone || '—'}</td>
                      <td className="py-3 px-4 font-semibold text-emerald-700">ACTIVE</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: All Users */}
      {activeTab === 'ALL_USERS' && (
        <div className="glass rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">State</th>
                  <th className="py-3 px-4">Last Login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {users.slice(0, 30).map((u) => (
                  <tr key={u.id} className="hover:bg-ncsc-paper/70">
                    <td className="py-3 px-4 font-mono font-semibold text-ncsc-teal">{u.username}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{u.fullName}</td>
                    <td className="py-3 px-4 text-slate-600">{u.role}</td>
                    <td className="py-3 px-4 text-slate-500">{u.state?.name || 'National'}</td>
                    <td className="py-3 px-4 text-slate-400">
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Admin Modal */}
      {showCreateAdminModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
          <div className="animate-sheet bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-modal max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-black/[0.04] pb-3">
              <h3 className="font-serif font-semibold text-base text-ncsc-navy">Provision Staff Account</h3>
              <button onClick={() => setShowCreateAdminModal(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            {!createdKey ? (
              <form onSubmit={handleCreateAdmin} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Role *</label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-full border border-black/10 text-xs bg-white"
                  >
                    <option value="ADMIN">Admin (Level 1)</option>
                    <option value="VOLUNTEER">Event Volunteer (QR Scanner)</option>
                    <option value="REG_DESK">Registration Desk</option>
                    <option value="HELPDESK">Helpdesk Operator</option>
                    <option value="JUDGE">Evaluation Judge</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Username *</label>
                  <input
                    type="text"
                    placeholder="e.g. admin.operations"
                    value={newAdminUsername}
                    onChange={(e) => setNewAdminUsername(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Ramesh Singhania"
                    value={newAdminFullName}
                    onChange={(e) => setNewAdminFullName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Official Email</label>
                    <input
                      type="email"
                      placeholder="admin@iiitnr.edu.in"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+91 94250 11223"
                      value={newAdminPhone}
                      onChange={(e) => setNewAdminPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateAdminModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-black/[0.07] text-slate-600 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold hover:brightness-95 transition-colors"
                  >
                    Create Account
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 text-xs text-center">
                <div className="p-4 bg-ncsc-mint-soft border border-transparent rounded-xl space-y-1">
                  <span className="text-[11px] text-emerald-800 font-semibold">Initial Account Password</span>
                  <p className="font-mono text-xl font-black text-emerald-900 select-all">{createdKey}</p>
                </div>
                <p className="text-slate-500 text-[11px]">
                  Provide this password to the administrator. They will be required to change it on their initial
                  sign-in.
                </p>
                <button
                  onClick={() => setShowCreateAdminModal(false)}
                  className="w-full py-2.5 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold"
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
