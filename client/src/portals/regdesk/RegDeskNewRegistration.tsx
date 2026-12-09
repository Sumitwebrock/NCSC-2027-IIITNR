import { LoginSlipModal } from '../../components/common/UserManagementTools';
import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { State } from '../../types';
import { DigitalIDCard } from '../../components/qr/DigitalIDCard';
import { useNotifications } from '../../context/NotificationContext';
import { CheckCircle2, QrCode, Shield, Users, ArrowRight, ArrowLeft, Printer, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';

export const RegDeskNewRegistration: React.FC = () => {
  const { addToast } = useNotifications();
  const [step, setStep] = useState(1);
  const [states, setStates] = useState<State[]>([]);
  const [loadingStates, setLoadingStates] = useState(true);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2009-06-20');
  const [gender, setGender] = useState('Male');
  const [school, setSchool] = useState('');
  const [studentClass, setStudentClass] = useState('Class 10');
  const [stateId, setStateId] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [tshirtSize, setTshirtSize] = useState('M');
  const [hostelBlock, setHostelBlock] = useState('Mahanadi Boys Hostel');
  const [hostelRoom, setHostelRoom] = useState('Room 204');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectCategory, setProjectCategory] = useState('Technology & Innovation');
  const [guideTeacher, setGuideTeacher] = useState('');

  // Verification Checkmarks
  const [identityVerified, setIdentityVerified] = useState(false);
  const [projectVerified, setProjectVerified] = useState(false);
  const [noDuplicateChecked, setNoDuplicateChecked] = useState(false);

  // Success result
  const [registeredResult, setRegisteredResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadStates() {
      try {
        const res = await api.listStatesAndMentors();
        setStates(res.states);
        if (res.states.length > 0) {
          setStateId(res.states[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingStates(false);
      }
    }
    loadStates();
  }, []);

  const handleRunDuplicateCheck = async () => {
    if (!fullName || !school || !stateId) {
      addToast('warning', 'Missing Details', 'Fill name, school and state before duplicate check.');
      return;
    }

    try {
      const res = await api.checkDuplicate({
        fullName,
        dateOfBirth,
        school,
        stateId
      });

      if (res.isDuplicate) {
        alert(`Duplicate Warning: Found existing record ${res.existingRecord.participantId} (${res.existingRecord.fullName}). Reason: ${res.matchReason}`);
        setNoDuplicateChecked(false);
      } else {
        addToast('success', 'No Duplicates Found', 'Verified clear: student does not exist in database.');
        setNoDuplicateChecked(true);
      }
    } catch (err: any) {
      addToast('error', 'Error', err.message);
    }
  };

  const handleCompleteRegistration = async (saveAsPending: boolean) => {
    setSubmitting(true);
    try {
      const res = await api.registerStudent({
        fullName,
        dateOfBirth,
        gender,
        school,
        studentClass,
        stateId,
        guardianName,
        guardianPhone,
        tshirtSize,
        hostelBlock,
        hostelRoom,
        projectTitle,
        projectCategory,
        guideTeacher,
        saveAsPending
      });

      setRegisteredResult(res);
      setStep(4);
      confetti({ particleCount: 80, spread: 60 });
      addToast('success', 'Participant Registered', `Issued ID: ${res.participantId}`);
    } catch (err: any) {
      addToast('error', 'Registration Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const [loginSlip, setLoginSlip] = useState<{ username: string; password: string } | null>(null);

  const handleMarkCheckIn = async () => {
    if (!registeredResult?.student?.id) return;
    try {
      const checkInRes = await api.checkIn({ participantId: registeredResult.participantId });
      if (checkInRes.loginSlip) setLoginSlip(checkInRes.loginSlip);
      addToast('success', 'Checked In', 'Participant marked physically present on campus.');
      confetti({ particleCount: 120, spread: 80 });
    } catch (err: any) {
      addToast('error', 'Check-in Error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Counters */}
      <div className="glass rounded-card p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">New Participant Registration</h1>
          <p className="text-xs text-slate-500">4-Step Verification, ID Generation, and Digital Card Kit Issue</p>
        </div>
        <div className="flex gap-4 text-xs font-semibold">
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Desk Operator</span>
            <span className="text-slate-800">Registration Desk 02</span>
          </div>
        </div>
      </div>

      {/* Stepper Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-semibold gap-1">
        <button
          onClick={() => setStep(1)}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            step === 1 ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          1. Student Details
        </button>
        <button
          onClick={() => fullName && setStep(2)}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            step === 2 ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          2. Verification & Duplicates
        </button>
        <button
          onClick={() => step >= 2 && setStep(3)}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            step === 3 ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          3. Project & Hostel
        </button>
        <button
          onClick={() => registeredResult && setStep(4)}
          className={`flex-1 py-1.5 rounded-xl transition-all ${
            step === 4 ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'
          }`}
        >
          4. ID & QR Card
        </button>
      </div>

      {/* Form Container */}
      <div className="glass rounded-card p-6">
        {step === 1 && (
          <div className="space-y-4 text-xs max-w-2xl">
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Participant Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Yashvardhan Chouhan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Date of Birth *</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">School Class</label>
                <input
                  type="text"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">State / UT *</label>
                <select
                  value={stateId}
                  onChange={(e) => setStateId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  {states.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">School Name & Town *</label>
              <input
                type="text"
                placeholder="Full school affiliation"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Guardian Name</label>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Parent / Guardian"
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Guardian Phone *</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="button"
                disabled={!fullName || !school || !guardianPhone}
                onClick={() => setStep(2)}
                className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 disabled:opacity-50 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs transition-colors"
              >
                Proceed to Verification <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 text-xs max-w-2xl">
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Physical & Duplicate Verification</h3>
            <div className="bg-ncsc-paper p-4 rounded-xl border border-black/[0.07] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-800">4-Field Duplicate Check</h4>
                  <p className="text-[11px] text-slate-500">
                    Matches Name + DOB + School + State against 640+ enrolled database records.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunDuplicateCheck}
                  className="bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs"
                >
                  Run Duplicate Scan
                </button>
              </div>

              {noDuplicateChecked && (
                <div className="p-2.5 bg-ncsc-mint-soft border border-transparent text-emerald-800 rounded-full flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Duplicate clearance confirmed: No conflicting entry found in database.</span>
                </div>
              )}
            </div>

            {/* Checklist */}
            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-3 p-3 rounded-full border border-black/[0.07] bg-white hover:bg-ncsc-paper cursor-pointer">
                <input
                  type="checkbox"
                  checked={identityVerified}
                  onChange={(e) => setIdentityVerified(e.target.checked)}
                  className="w-4 h-4 text-ncsc-teal rounded focus:ring-ncsc-ink/10"
                />
                <div>
                  <span className="font-semibold text-slate-900 block">Original School Identity Proof Verified</span>
                  <span className="text-[11px] text-slate-500">Aadhar / School ID verified physically by desk operator.</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-full border border-black/[0.07] bg-white hover:bg-ncsc-paper cursor-pointer">
                <input
                  type="checkbox"
                  checked={projectVerified}
                  onChange={(e) => setProjectVerified(e.target.checked)}
                  className="w-4 h-4 text-ncsc-teal rounded focus:ring-ncsc-ink/10"
                />
                <div>
                  <span className="font-semibold text-slate-900 block">Scientific Project Authenticated by Guide Teacher</span>
                  <span className="text-[11px] text-slate-500">Official NCSC State endorsement letter verified.</span>
                </div>
              </label>
            </div>

            <div className="pt-3 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 border border-black/[0.07] text-slate-600 font-semibold px-4 py-2 rounded-xl text-xs"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                disabled={!identityVerified || !projectVerified}
                onClick={() => setStep(3)}
                className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 disabled:opacity-50 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs transition-colors"
              >
                Proceed to Project Details <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 text-xs max-w-2xl">
            <h3 className="font-serif font-semibold text-sm text-ncsc-navy">Project & Hostel Allocation</h3>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Scientific Project Title *</label>
              <input
                type="text"
                placeholder="e.g. Low-Cost Automated Solar Water Disinfection"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Theme / Category</label>
                <select
                  value={projectCategory}
                  onChange={(e) => setProjectCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="Physical Sciences">Physical Sciences</option>
                  <option value="Health & Nutrition">Health & Nutrition</option>
                  <option value="Sustainable Agriculture">Sustainable Agriculture</option>
                  <option value="Technology & Innovation">Technology & Innovation</option>
                  <option value="Sustainable Living">Sustainable Living</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Guide Teacher</label>
                <input
                  type="text"
                  placeholder="Teacher Name"
                  value={guideTeacher}
                  onChange={(e) => setGuideTeacher(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-black/[0.04]">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Allotted Hostel Block</label>
                <select
                  value={hostelBlock}
                  onChange={(e) => setHostelBlock(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                >
                  <option value="Mahanadi Boys Hostel">Mahanadi Boys Hostel</option>
                  <option value="Shivnath Girls Hostel">Shivnath Girls Hostel</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Room Number</label>
                <input
                  type="text"
                  value={hostelRoom}
                  onChange={(e) => setHostelRoom(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  placeholder="e.g. Room 204"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex items-center gap-1.5 border border-black/[0.07] text-slate-600 font-semibold px-4 py-2 rounded-xl text-xs"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleCompleteRegistration(true)}
                  className="border border-black/10 hover:bg-ncsc-paper text-slate-700 font-semibold px-4 py-2 rounded-xl text-xs"
                >
                  Save as Pending
                </button>
                <button
                  type="button"
                  disabled={submitting || !projectTitle}
                  onClick={() => handleCompleteRegistration(false)}
                  className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-6 py-2 rounded-full text-xs"
                >
                  <QrCode className="w-4 h-4" /> Generate ID & QR Card
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 4 && registeredResult && (
          <div className="flex flex-col items-center space-y-4 py-2">
            <div className="bg-ncsc-mint-soft border border-transparent text-emerald-900 rounded-xl p-4 text-xs text-center max-w-md w-full">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
              <h4 className="font-semibold text-sm">Participant Registration Complete!</h4>
              <p className="mt-1">
                Generated Participant ID: <strong className="font-mono text-sm text-ncsc-teal">{registeredResult.participantId}</strong>
              </p>
            </div>

            {/* Print and Mark Check-in Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs"
              >
                <Printer className="w-4 h-4" /> Print Identity Card
              </button>
              <button
                onClick={handleMarkCheckIn}
                className="flex items-center gap-2 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs"
              >
                <CheckCircle2 className="w-4 h-4" /> Mark Physical Check-in Now
              </button>
            </div>
          </div>
        )}
      </div>
      {loginSlip && (
        <LoginSlipModal slip={loginSlip} studentName={registeredResult?.student?.fullName} onClose={() => setLoginSlip(null)} />
      )}
    </div>
  );
};
