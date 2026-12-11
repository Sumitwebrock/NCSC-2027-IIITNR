import React, { useEffect, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Download, FileSpreadsheet, GraduationCap, KeyRound, Upload, UserPlus, X } from 'lucide-react';

const STAFF_ROLES = [
  { value: 'MENTOR', label: 'State Mentor' },
  { value: 'REG_DESK', label: 'Registration Desk' },
  { value: 'JUDGE', label: 'Evaluation Judge' },
  { value: 'HELPDESK', label: 'Helpdesk Staff' },
  { value: 'VOLUNTEER', label: 'Volunteer' }
];

const Modal = ({ title, onClose, children, wide }) => (
  <div className="fixed inset-0 z-50 overflow-y-auto bg-black/30 backdrop-blur-md animate-overlay flex items-center justify-center p-4">
    <div className={`bg-white rounded-2xl shadow-modal w-full ${wide ? 'max-w-2xl' : 'max-w-md'} p-6 space-y-4`}>
      <div className="animate-sheet flex items-center justify-between">
        <h3 className="font-serif font-semibold text-base text-ncsc-navy">{title}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Close">
          <X className="w-5 h-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

function downloadSheet(rows, filename) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, filename);
}

const input =
  'w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-ncsc-teal focus:outline-none';

/** Shows a freshly issued password once, with copy guidance. */
export const CredentialBox = ({ username, password, note }) => (
  <div className="p-4 bg-ncsc-mint-soft border border-transparent rounded-xl space-y-2 text-center">
    <KeyRound className="w-5 h-5 text-emerald-700 mx-auto" />
    <p className="text-[11px] text-emerald-800">Username</p>
    <p className="font-mono text-base font-semibold text-emerald-900 select-all">{username}</p>
    <p className="text-[11px] text-emerald-800">Password</p>
    <p className="font-mono text-xl font-black text-emerald-900 select-all">{password}</p>
    <p className="text-[11px] text-emerald-700">
      {note || 'Shown only once. Share it privately; they will set their own password at first sign-in.'}
    </p>
  </div>
);

// ------------------------------------------------------------------ Add user

export const AddUserModal = ({ onClose, onCreated }) => {
  const { user } = useAuth();
  const { addToast } = useNotifications();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    role: 'REG_DESK',
    email: '',
    phone: '',
    stateCode: ''
  });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const roles = user?.role === 'SUPER_ADMIN' ? [...STAFF_ROLES, { value: 'ADMIN', label: 'Admin (L1)' }] : STAFF_ROLES;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.createUser(form);
      setResult({ username: res.user.username, password: res.initialPassword });
      onCreated();
    } catch (err) {
      addToast('error', 'Could not create user', err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Add a staff account" onClose={onClose}>
      {result ? (
        <div className="space-y-3">
          <CredentialBox {...result} />
          <button onClick={onClose} className="w-full py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold text-xs">
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Full name</label>
            <input className={input} value={form.fullName} onChange={set('fullName')} required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Username</label>
              <input
                className={input}
                value={form.username}
                onChange={set('username')}
                placeholder="regdesk.04"
                required
                pattern="[a-zA-Z0-9._\-]{3,40}"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Role</label>
              <select className={input + ' bg-white'} value={form.role} onChange={set('role')}>
                {roles.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Email (optional)</label>
              <input className={input} type="email" value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Phone (optional)</label>
              <input className={input} value={form.phone} onChange={set('phone')} />
            </div>
          </div>
          {form.role === 'MENTOR' && (
            <div>
              <label className="block font-semibold text-slate-600 mb-1">State code (e.g. CG, OD)</label>
              <input className={input} value={form.stateCode} onChange={set('stateCode')} maxLength={4} />
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold disabled:opacity-60"
          >
            {busy ? 'Creating…' : 'Create account'}
          </button>
        </form>
      )}
    </Modal>
  );
};

// ------------------------------------------------------------------ Add one student

const EMPTY_STUDENT = {
  fullName: '',
  dateOfBirth: '',
  gender: 'Male',
  school: '',
  studentClass: 'Class 8',
  stateCode: '',
  guardianName: '',
  guardianPhone: '',
  projectTitle: '',
  projectCategory: '',
  guideTeacher: ''
};

/** Pre-register a single student (same rules as the Excel import: duplicates are refused). */
export const AddStudentModal = ({ onClose, onCreated }) => {
  const { addToast } = useNotifications();
  const [states, setStates] = useState([]);
  const [form, setForm] = useState(EMPTY_STUDENT);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    api
      .listStatesAndMentors()
      .then((res) => {
        const list = res.states || [];
        setStates(list);
        setForm((f) => (f.stateCode || !list.length ? f : { ...f, stateCode: list[0].code }));
      })
      .catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const row = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''));
      const res = await api.importStudents([row]);
      if (res.created?.length) {
        setCreated(res.created[0]);
        onCreated();
      } else {
        addToast('error', 'Student not added', res.skipped?.[0]?.reason || 'Please check the details.');
      }
    } catch (err) {
      addToast('error', 'Student not added', err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (label, key, props = {}) => (
    <div>
      <label className="block font-semibold text-slate-600 mb-1">{label}</label>
      <input className={input} value={form[key]} onChange={set(key)} {...props} />
    </div>
  );

  return (
    <Modal title="Add a student" onClose={onClose} wide>
      {created ? (
        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-ncsc-paper border border-black/[0.06]">
            <p className="text-slate-500">Student added</p>
            <p className="mt-1 text-base font-semibold text-ncsc-ink">{created.fullName}</p>
            <p className="mt-1 font-mono text-sm">{created.participantId}</p>
          </div>
          <p className="text-slate-500">
            Status: pre-registered. The student gets the ID card and login slip at the registration desk.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setCreated(null);
                setForm({ ...EMPTY_STUDENT, stateCode: form.stateCode });
              }}
              className="py-2 rounded-xl border border-black/10 font-semibold"
            >
              Add another
            </button>
            <button onClick={onClose} className="py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold">
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3 text-xs">
          {field('Full name', 'fullName', { required: true, minLength: 2 })}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {field('Date of birth', 'dateOfBirth', { type: 'date', required: true })}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Gender</label>
              <select className={input + ' bg-white'} value={form.gender} onChange={set('gender')}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Class</label>
              <select className={input + ' bg-white'} value={form.studentClass} onChange={set('studentClass')}>
                {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {field('School', 'school', { required: true, minLength: 2 })}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">State</label>
              <select className={input + ' bg-white'} value={form.stateCode} onChange={set('stateCode')} required>
                {states.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {field('Guardian name (optional)', 'guardianName')}
            {field('Guardian phone', 'guardianPhone', { required: true, minLength: 6, inputMode: 'tel' })}
          </div>
          {field('Project title', 'projectTitle', { required: true, minLength: 2 })}
          <div className="grid grid-cols-2 gap-2">
            {field('Project category (optional)', 'projectCategory')}
            {field('Guide teacher (optional)', 'guideTeacher')}
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold disabled:opacity-60"
          >
            {busy ? 'Adding…' : 'Add student'}
          </button>
        </form>
      )}
    </Modal>
  );
};

// ------------------------------------------------------------------ Bulk import

const TEMPLATES = {
  staff: {
    title: 'Import staff from Excel',
    file: 'ncsc-staff-template.xlsx',
    columns: ['fullName', 'username', 'role', 'email', 'phone', 'stateCode'],
    sample: [
      { fullName: 'Ravi Sahu', username: 'regdesk.05', role: 'REG_DESK', email: '', phone: '', stateCode: '' },
      { fullName: 'P. Nayak', username: 'judge.panela.04', role: 'JUDGE', email: '', phone: '', stateCode: '' }
    ],
    help: 'role must be one of MENTOR, REG_DESK, JUDGE, HELPDESK, VOLUNTEER. stateCode only for mentors.'
  },
  students: {
    title: 'Import students (pre-registration)',
    file: 'ncsc-students-template.xlsx',
    columns: [
      'fullName',
      'dateOfBirth',
      'gender',
      'school',
      'studentClass',
      'stateCode',
      'guardianName',
      'guardianPhone',
      'projectTitle',
      'projectCategory',
      'guideTeacher'
    ],
    sample: [
      {
        fullName: 'Ananya Patel',
        dateOfBirth: '2011-03-14',
        gender: 'Female',
        school: 'Govt. HSS Raipur',
        studentClass: 'Class 8',
        stateCode: 'CG',
        guardianName: 'R. Patel',
        guardianPhone: '9876500000',
        projectTitle: 'Low-cost water filter',
        projectCategory: 'Health & Nutrition',
        guideTeacher: 'S. Verma'
      }
    ],
    help: 'dateOfBirth as YYYY-MM-DD. Duplicates (same name, DOB, school, state) are skipped. Students get their login slip at check-in.'
  }
};

export const BulkImportModal = ({ mode, onClose, onDone }) => {
  const t = TEMPLATES[mode];
  const { addToast } = useNotifications();
  const fileRef = useRef(null);
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const wb = XLSX.read(await f.arrayBuffer(), { cellDates: true });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const parsed = XLSX.utils
      .sheet_to_json(sheet, { defval: '', raw: false, dateNF: 'yyyy-mm-dd' })
      .map((r) =>
        Object.fromEntries(Object.entries(r).map(([k, v]) => [k.trim(), typeof v === 'string' ? v.trim() : v]))
      )
      .filter((r) => Object.values(r).some((v) => v !== ''));
    if (parsed.length > 500)
      addToast('warning', 'Large file', 'Only the first 500 rows will be imported. Split the file for more.');
    setRows(parsed.slice(0, 500));
    setFileName(f.name);
    setResult(null);
  };

  const run = async () => {
    setBusy(true);
    try {
      const res = mode === 'staff' ? await api.bulkCreateUsers(rows) : await api.importStudents(rows);
      setResult(res);
      onDone();
    } catch (err) {
      addToast('error', 'Import failed', err.message);
    } finally {
      setBusy(false);
    }
  };

  const problems = result ? result.failed || result.skipped || [] : [];
  const ok = result ? result.created || [] : [];

  return (
    <Modal title={t.title} onClose={onClose} wide>
      <div className="space-y-3 text-xs">
        <p className="text-slate-600">{t.help}</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => downloadSheet([...t.sample], t.file)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/10 font-semibold text-slate-700"
          >
            <Download className="w-4 h-4" /> Download template
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-ncsc-sun text-ncsc-ink font-semibold"
          >
            <Upload className="w-4 h-4" /> Choose Excel / CSV
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={onFile} />
        </div>

        {rows.length > 0 && !result && (
          <div className="p-3 bg-ncsc-paper rounded-full border border-black/[0.07] space-y-2">
            <p>
              <FileSpreadsheet className="w-4 h-4 inline text-ncsc-teal" /> <b>{fileName}</b>: {rows.length} rows
            </p>
            <div className="max-h-40 overflow-auto text-[11px] font-mono text-slate-600">
              {rows.slice(0, 5).map((r, i) => (
                <div key={i} className="truncate">
                  {t.columns
                    .map((c) => r[c])
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              ))}
              {rows.length > 5 && <div>… and {rows.length - 5} more</div>}
            </div>
            <button
              onClick={run}
              disabled={busy}
              className="w-full py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold disabled:opacity-60"
            >
              {busy ? 'Importing… (this can take a minute)' : `Import ${rows.length} rows`}
            </button>
          </div>
        )}

        {result && (
          <div className="space-y-2">
            <p className="font-semibold text-emerald-700">
              ✔ {ok.length} created{problems.length ? ` · ${problems.length} skipped` : ''}
            </p>
            {mode === 'staff' && ok.length > 0 && (
              <button
                onClick={() => downloadSheet(ok, `ncsc-staff-logins-${Date.now()}.xlsx`)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-ncsc-sun text-ncsc-ink font-semibold"
              >
                <Download className="w-4 h-4" /> Download login sheet (passwords shown once)
              </button>
            )}
            {mode === 'students' && ok.length > 0 && (
              <button
                onClick={() => downloadSheet(ok, `ncsc-imported-students-${Date.now()}.xlsx`)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/10 font-semibold"
              >
                <Download className="w-4 h-4" /> Download participant IDs
              </button>
            )}
            {problems.length > 0 && (
              <div className="max-h-48 overflow-auto border border-transparent bg-ncsc-sun-soft rounded-xl p-2 text-[11px]">
                {problems.map((p, i) => (
                  <div key={i}>
                    Row {p.row}
                    {p.username || p.fullName ? ` (${p.username || p.fullName})` : ''}: {p.error || p.reason}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

/** Buttons + modals bundle for the Users page header. */
export const UserManagementActions = ({ onChanged }) => {
  const [open, setOpen] = useState(null);
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => setOpen('add')}
        className="flex items-center gap-1.5 bg-ncsc-sun text-ncsc-ink font-semibold px-3 py-2 rounded-full text-xs"
      >
        <UserPlus className="w-4 h-4" /> Add user
      </button>
      <button
        onClick={() => setOpen('student')}
        className="flex items-center gap-1.5 bg-ncsc-ink text-white font-semibold px-3 py-2 rounded-full text-xs"
      >
        <GraduationCap className="w-4 h-4" /> Add student
      </button>
      <button
        onClick={() => setOpen('staff')}
        className="flex items-center gap-1.5 border border-black/10 bg-white text-slate-700 font-semibold px-3 py-2 rounded-full text-xs"
      >
        <Upload className="w-4 h-4" /> Import staff
      </button>
      <button
        onClick={() => setOpen('students')}
        className="flex items-center gap-1.5 border border-black/10 bg-white text-slate-700 font-semibold px-3 py-2 rounded-full text-xs"
      >
        <Upload className="w-4 h-4" /> Import students
      </button>
      {open === 'add' && <AddUserModal onClose={() => setOpen(null)} onCreated={onChanged} />}
      {open === 'student' && <AddStudentModal onClose={() => setOpen(null)} onCreated={onChanged} />}
      {(open === 'staff' || open === 'students') && (
        <BulkImportModal mode={open} onClose={() => setOpen(null)} onDone={onChanged} />
      )}
    </div>
  );
};

// ------------------------------------------------------------------ Student login slip

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Printable slip handed to the student at check-in: app link + username + password. */
export function printLoginSlip(slip, studentName) {
  const url = window.location.origin;
  const w = window.open('', '_blank', 'width=420,height=560');
  if (!w) return;
  w.document.write(`<!doctype html><html><head><title>NCSC login slip</title>
    <style>body{font-family:system-ui,sans-serif;padding:24px;color:#14284B}
    .box{border:2px dashed #14284B;border-radius:12px;padding:18px}
    h2{margin:0 0 4px} .k{font-size:12px;color:#555;margin-top:12px} .v{font-family:monospace;font-size:20px;font-weight:700}
    ol{font-size:13px;padding-left:18px}</style></head><body><div class="box">
    <h2>NCSC 2026 · Student app</h2>${studentName ? `<div>${escapeHtml(studentName)}</div>` : ''}
    <div class="k">Open on your phone</div><div class="v" style="font-size:16px">${escapeHtml(url)}</div>
    <div class="k">Username</div><div class="v">${escapeHtml(slip.username)}</div>
    <div class="k">Password</div><div class="v">${escapeHtml(slip.password)}</div>
    <ol><li>Open the link in Chrome (Android) or Safari (iPhone)</li>
    <li>Install / "Add to Home Screen"</li><li>Sign in and tap <b>Turn on notifications</b></li></ol>
    <div style="font-size:11px;color:#777">Keep this slip private.</div></div>
    <script>window.onload=()=>{window.print()}</script></body></html>`);
  w.document.close();
}

export const LoginSlipModal = ({ slip, studentName, onClose }) => (
  <Modal title="Student app login" onClose={onClose}>
    <CredentialBox
      username={slip.username}
      password={slip.password}
      note="Print this slip or write it down for the student. It is shown only once."
    />
    <div className="flex gap-2">
      <button
        onClick={() => printLoginSlip(slip, studentName)}
        className="flex-1 py-2 rounded-xl bg-ncsc-sun text-ncsc-ink font-semibold text-xs"
      >
        Print slip
      </button>
      <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-black/10 font-semibold text-xs">
        Done
      </button>
    </div>
  </Modal>
);
