import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Student } from '../../types';
import { useNotifications } from '../../context/NotificationContext';
import { Lock, Save, ShieldAlert, User, Phone, Shirt, Check } from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { addToast } = useNotifications();

  // Editable fields
  const [guardianPhone, setGuardianPhone] = useState('');
  const [tshirtSize, setTshirtSize] = useState('M');
  const [accommodation, setAccommodation] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api.getStudentProfile();
        setStudent(data);
        setGuardianPhone(data.guardianPhone || '');
        setTshirtSize(data.tshirtSize || 'M');
        setAccommodation(data.accommodation || '');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateStudentProfile({
        guardianPhone,
        tshirtSize,
        accommodation
      });
      setStudent(res.student);
      addToast('success', 'Profile Updated', 'Editable preferences saved successfully.');
    } catch (err: any) {
      addToast('error', 'Update Failed', err.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Loading profile...</div>;
  if (!student) return <div className="py-20 text-center text-xs text-slate-500">Profile not found</div>;

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <div className="glass rounded-2xl p-5 border-slate-200/70 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-ncsc-sun flex items-center justify-center font-semibold text-xl text-ncsc-ink shrink-0">
          {student.fullName.charAt(0)}
        </div>
        <div>
          <span className="font-mono text-xs font-semibold text-ncsc-teal">{student.participantId}</span>
          <h2 className="font-serif font-semibold text-lg text-slate-900 leading-tight">{student.fullName}</h2>
          <p className="text-xs text-slate-500">{student.studentClass} · {student.state?.name}</p>
        </div>
      </div>

      {/* Locked Fields Notice */}
      <div className="bg-ncsc-sun-soft border border-transparent rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
        <ShieldAlert className="w-4 h-4 text-ncsc-amber shrink-0 mt-0.5" />
        <p>
          Institutional identity fields (<Lock className="w-3 h-3 inline pb-0.5 text-amber-700" /> State, School, Class, Mentor) are locked for security and correctable only at the Registration Desk.
        </p>
      </div>

      {/* Locked Fields Section */}
      <div className="glass rounded-card p-5 space-y-3">
        <h3 className="font-serif font-semibold text-xs text-slate-400">
          Locked Institutional Records
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-full bg-ncsc-paper border border-slate-200/60 relative">
            <span className="text-slate-400 block text-[11px]">School / Institution</span>
            <span className="font-semibold text-slate-800">{student.school}</span>
            <Lock className="w-3.5 h-3.5 text-slate-400 absolute top-3 right-3" />
          </div>

          <div className="p-3 rounded-full bg-ncsc-paper border border-slate-200/60 relative">
            <span className="text-slate-400 block text-[11px]">Represented State</span>
            <span className="font-semibold text-slate-800">{student.state?.name} ({student.state?.code})</span>
            <Lock className="w-3.5 h-3.5 text-slate-400 absolute top-3 right-3" />
          </div>

          <div className="p-3 rounded-full bg-ncsc-paper border border-slate-200/60 relative">
            <span className="text-slate-400 block text-[11px]">Date of Birth</span>
            <span className="font-semibold text-slate-800">
              {new Date(student.dateOfBirth).toLocaleDateString()}
            </span>
            <Lock className="w-3.5 h-3.5 text-slate-400 absolute top-3 right-3" />
          </div>

          <div className="p-3 rounded-full bg-ncsc-paper border border-slate-200/60 relative">
            <span className="text-slate-400 block text-[11px]">Assigned State Mentor</span>
            <span className="font-semibold text-slate-800">
              {student.state?.mentor?.fullName || 'State Coordination Desk'}
            </span>
            <Lock className="w-3.5 h-3.5 text-slate-400 absolute top-3 right-3" />
          </div>
        </div>
      </div>

      {/* Editable Preferences Form */}
      <form onSubmit={handleSave} className="glass rounded-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-xs text-ncsc-teal">
          Editable Participant Preferences
        </h3>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-slate-500" /> Guardian Contact Phone
          </label>
          <input
            type="text"
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            placeholder="+91 98765 43210"
            required
          />
        </div>

        <div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Shirt className="w-3.5 h-3.5 text-slate-500" /> T-Shirt Size
            </label>
            <select
              value={tshirtSize}
              onChange={(e) => setTshirtSize(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
            >
              <option value="S">S (36)</option>
              <option value="M">M (38)</option>
              <option value="L">L (40)</option>
              <option value="XL">XL (42)</option>
              <option value="XXL">XXL (44)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Special Accommodation / Dietary Notes
          </label>
          <textarea
            value={accommodation}
            onChange={(e) => setAccommodation(e.target.value)}
            rows={2}
            placeholder="e.g. Ground floor request, specific dietary allergies"
            className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-xs transition-colors"
        >
          {saving ? 'Saving Changes...' : <><Save className="w-4 h-4" /> Save Preferences</>}
        </button>
      </form>
    </div>
  );
};
