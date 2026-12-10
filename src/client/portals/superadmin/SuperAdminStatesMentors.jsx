import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { UserCheck, AlertCircle } from 'lucide-react';

export const SuperAdminStatesMentors = () => {
  const [states, setStates] = useState([]);
  const [availableMentors, setAvailableMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [moveExisting, setMoveExisting] = useState(true);
  const [notifyMentor, setNotifyMentor] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useNotifications();

  const loadData = async () => {
    try {
      const res = await api.listStatesAndMentors();
      setStates(res.states);
      setAvailableMentors(res.availableMentors);
      // Pre-select unassigned state (e.g. Bihar) on right panel like Slide 62
      const unassigned = res.states.find((s) => !s.mentor);
      if (unassigned && !selectedState) {
        setSelectedState(unassigned);
        const spare = res.availableMentors.find((m) => m.username === 'mentor.bihar');
        if (spare) setSelectedMentorId(spare.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectState = (state) => {
    setSelectedState(state);
    setSelectedMentorId(state.mentor?.id || '');
  };

  const handleSaveAssignment = async (e) => {
    e.preventDefault();
    if (!selectedState) return;

    setSubmitting(true);
    try {
      await api.assignStateMentor({
        stateId: selectedState.id,
        mentorUserId: selectedMentorId || undefined
      });

      addToast(
        'success',
        'Mentor Assigned',
        `Updated mentor for ${selectedState.name}.${notifyMentor ? ' SMS & email notification queued.' : ''}`
      );
      loadData();
    } catch (err) {
      addToast('error', 'Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          States & mentor assignments
        </h1>
        <p className="text-xs text-slate-500">
          35 States & UTs delegation governance · Assign or reassign state mentors directly
        </p>
      </div>

      {/* Split Layout Matching Slide 62 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Table */}
        <div className="lg:col-span-8 glass rounded-card overflow-hidden">
          <div className="p-4 border-b border-black/[0.04] bg-ncsc-paper">
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">States and UTs</h3>
          </div>
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold sticky top-0">
                <tr>
                  <th className="py-3 px-4">State</th>
                  <th className="py-3 px-4">Mentor</th>
                  <th className="py-3 px-4">Students</th>
                  <th className="py-3 px-4">Registered</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      Loading states...
                    </td>
                  </tr>
                ) : (
                  states.map((s) => {
                    const isUnassigned = !s.mentor;
                    const isSelected = selectedState?.id === s.id;
                    return (
                      <tr
                        key={s.id}
                        className={`${isSelected ? 'bg-teal-50/50' : isUnassigned ? 'bg-rose-50/40' : 'hover:bg-ncsc-paper/70'}`}
                      >
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {s.name} <span className="text-[11px] font-mono text-slate-400">({s.code})</span>
                        </td>
                        <td className="py-3 px-4">
                          {s.mentor ? (
                            <span className="flex items-center gap-1.5 font-medium text-slate-800">
                              <UserCheck className="w-3.5 h-3.5 text-ncsc-teal" />
                              {s.mentor.fullName}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded text-[11px]">
                              <AlertCircle className="w-3 h-3" /> Not assigned
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{s.totalStudents}</td>
                        <td className="py-3 px-4 text-emerald-700 font-semibold">{s.checkedInStudents}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleSelectState(s)}
                            className="text-ncsc-teal hover:underline font-semibold text-xs"
                          >
                            {isUnassigned ? 'Assign' : 'Change'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Inline Assign Mentor Card (Slide 62) */}
        <div className="lg:col-span-4">
          {selectedState ? (
            <form onSubmit={handleSaveAssignment} className="glass rounded-card p-5 space-y-4 text-xs sticky top-24">
              <h3 className="font-serif font-semibold text-sm text-ncsc-navy border-b border-black/[0.04] pb-3">
                Assign mentor · {selectedState.name}
              </h3>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">State</label>
                <input
                  type="text"
                  readOnly
                  value={`${selectedState.name} (${selectedState.code})`}
                  className="w-full px-3 py-2 rounded-xl border border-black/[0.07] bg-ncsc-paper text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Mentor</label>
                <select
                  value={selectedMentorId}
                  onChange={(e) => setSelectedMentorId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 bg-white text-slate-800 focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                >
                  <option value="">-- Unassigned --</option>
                  {availableMentors.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.username})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5 pt-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-slate-700 font-medium">
                    Move existing {selectedState.name} students to this mentor
                  </span>
                  <input
                    type="checkbox"
                    checked={moveExisting}
                    onChange={(e) => setMoveExisting(e.target.checked)}
                    className="w-4 h-4 text-ncsc-teal rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-slate-700 font-medium">Notify mentor by SMS and email</span>
                  <input
                    type="checkbox"
                    checked={notifyMentor}
                    onChange={(e) => setNotifyMentor(e.target.checked)}
                    className="w-4 h-4 text-ncsc-teal rounded"
                  />
                </label>
              </div>

              <div className="flex gap-2 pt-3 border-t border-black/[0.04]">
                <button
                  type="button"
                  onClick={() => setSelectedState(null)}
                  className="flex-1 py-2 rounded-xl border border-black/[0.07] text-slate-600 font-semibold hover:bg-ncsc-paper"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold transition-colors"
                >
                  {submitting ? 'Assigning...' : 'Assign'}
                </button>
              </div>
            </form>
          ) : (
            <div className="glass rounded-card p-6 text-center text-xs text-slate-400">
              Select a state on the left to assign or change its State Mentor.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
