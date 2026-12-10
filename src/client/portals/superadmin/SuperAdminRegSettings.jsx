import React, { useState } from 'react';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { Save, Check } from 'lucide-react';

export const SuperAdminRegSettings = () => {
  const { addToast } = useNotifications();
  const [regOpen, setRegOpen] = useState(true);
  const [mentorsPreReg, setMentorsPreReg] = useState(true);
  const [allowDeskCorrections, setAllowDeskCorrections] = useState(true);
  const [requireDobAdmin, setRequireDobAdmin] = useState(true);
  const [idFormat, setIdFormat] = useState('NCSC-{STATE_CODE}-{0000}');
  const [dupFields, setDupFields] = useState(['fullName', 'dateOfBirth', 'school', 'stateId']);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        api.updateSystemToggle({ key: 'registration_open', value: regOpen }),
        api.updateSystemToggle({ key: 'mentors_can_preregister', value: mentorsPreReg }),
        api.updateSystemToggle({ key: 'allow_desk_corrections', value: allowDeskCorrections }),
        api.updateSystemToggle({ key: 'require_admin_approval_dob', value: requireDobAdmin }),
        api.updateSystemToggle({ key: 'participant_id_format', value: idFormat })
      ]);
      addToast('success', 'Registration Settings Saved', 'Platform parameters updated across all desks.');
    } catch (err) {
      addToast('error', 'Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Registration & ID Settings
        </h1>
        <p className="text-xs text-slate-500">
          Configure participant ID formatting, duplicate criteria, and desk authorizations
        </p>
      </div>

      <form onSubmit={handleSave} className="glass rounded-card p-6 space-y-6 text-xs max-w-2xl">
        <div className="space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Operational Toggles</h3>

          <label className="flex items-center justify-between p-3.5 rounded-xl border border-black/[0.07] bg-ncsc-paper cursor-pointer">
            <div>
              <span className="font-semibold text-slate-800 block text-xs">
                Allow Registration Desks to Accept New Students
              </span>
              <span className="text-[11px] text-slate-500">
                When disabled, desks can only search and check in existing records.
              </span>
            </div>
            <input
              type="checkbox"
              checked={regOpen}
              onChange={(e) => setRegOpen(e.target.checked)}
              className="w-5 h-5 text-ncsc-teal rounded focus:ring-ncsc-ink/10"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl border border-black/[0.07] bg-ncsc-paper cursor-pointer">
            <div>
              <span className="font-semibold text-slate-800 block text-xs">
                State Mentors Can Pre-Register Delegates
              </span>
              <span className="text-[11px] text-slate-500">
                Enables the 3-step advance registration wizard in Mentor portals.
              </span>
            </div>
            <input
              type="checkbox"
              checked={mentorsPreReg}
              onChange={(e) => setMentorsPreReg(e.target.checked)}
              className="w-5 h-5 text-ncsc-teal rounded focus:ring-ncsc-ink/10"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl border border-black/[0.07] bg-ncsc-paper cursor-pointer">
            <div>
              <span className="font-semibold text-slate-800 block text-xs">
                Allow Direct Corrections at Registration Desks
              </span>
              <span className="text-[11px] text-slate-500">
                Allows operators to fix typos in spelling, t-shirt sizes, and meals.
              </span>
            </div>
            <input
              type="checkbox"
              checked={allowDeskCorrections}
              onChange={(e) => setAllowDeskCorrections(e.target.checked)}
              className="w-5 h-5 text-ncsc-teal rounded focus:ring-ncsc-ink/10"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl border border-black/[0.07] bg-ncsc-paper cursor-pointer">
            <div>
              <span className="font-semibold text-slate-800 block text-xs">
                Require Super Admin Approval for Date of Birth Changes
              </span>
              <span className="text-[11px] text-slate-500">
                Prevents unauthorized age-category manipulation at physical desks.
              </span>
            </div>
            <input
              type="checkbox"
              checked={requireDobAdmin}
              onChange={(e) => setRequireDobAdmin(e.target.checked)}
              className="w-5 h-5 text-ncsc-teal rounded focus:ring-ncsc-ink/10"
            />
          </label>
        </div>

        <div className="pt-2 border-t border-black/[0.04] space-y-4">
          <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Participant ID & Duplicate Engine</h3>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Participant ID Template Format</label>
            <input
              type="text"
              value={idFormat}
              onChange={(e) => setIdFormat(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-black/10 font-mono text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Tokens: <code>{`{STATE_CODE}`}</code> expands to state code (e.g. CG), <code>{`{0000}`}</code> expands to
              zero-padded sequence.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Active Duplicate Detection Match Fields</label>
            <div className="grid grid-cols-2 gap-2 text-slate-700">
              {['Full Student Name', 'Date of Birth', 'School Affiliation', 'Represented State'].map((f) => (
                <div
                  key={f}
                  className="flex items-center gap-2 p-2 rounded-full bg-ncsc-paper border border-black/[0.07]"
                >
                  <Check className="w-4 h-4 text-ncsc-teal" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
        >
          {saving ? (
            'Updating Settings...'
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Registration Configuration
            </>
          )}
        </button>
      </form>
    </div>
  );
};
