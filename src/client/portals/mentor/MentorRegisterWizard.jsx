import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { CheckCircle2, ArrowRight, ArrowLeft, Upload, Shield } from 'lucide-react';

export const MentorRegisterWizard = () => {
  const navigate = useNavigate();
  const { addToast } = useNotifications();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Student details
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2009-08-14');
  const [gender, setGender] = useState('Female');
  const [school, setSchool] = useState('');
  const [studentClass, setStudentClass] = useState('Class 10');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [tshirtSize, setTshirtSize] = useState('M');

  // Step 2: Project details
  const [projectTitle, setProjectTitle] = useState('');
  const [projectCategory, setProjectCategory] = useState('Health & Nutrition');
  const [guideTeacher, setGuideTeacher] = useState('');
  const [projectSummary, setProjectSummary] = useState('');
  const [teamSize, setTeamSize] = useState('1');
  const [fileName, setFileName] = useState('');

  const categories = [
    'Physical Sciences',
    'Health & Nutrition',
    'Sustainable Agriculture',
    'Technology & Innovation',
    'Sustainable Living'
  ];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await api.preRegisterStudent({
        fullName,
        dateOfBirth,
        gender,
        school,
        studentClass,
        guardianName,
        guardianPhone,
        tshirtSize,
        projectTitle,
        projectCategory,
        guideTeacher,
        projectSummary,
        teamSize
      });

      addToast('success', 'Student Pre-Registered', `Assigned Participant ID: ${res.participantId}`);
      navigate('/mentor/students');
    } catch (err) {
      addToast('error', 'Registration Error', err.message || 'Failed to pre-register student');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">
          Pre-Register Student Participant
        </h1>
        <p className="text-xs text-slate-500">State Mentor Delegation · Advance Participant & Project Registration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Wizard Form Area */}
        <div className="lg:col-span-2 glass rounded-card p-6 space-y-6">
          {/* Stepper Pills */}
          <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-semibold gap-1">
            <button
              onClick={() => setStep(1)}
              className={`flex-1 py-1.5 rounded-xl transition-all ${step === 1 ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
            >
              1. Student Details
            </button>
            <button
              onClick={() => fullName && school && setStep(2)}
              className={`flex-1 py-1.5 rounded-xl transition-all ${step === 2 ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
            >
              2. Project Details
            </button>
            <button
              onClick={() => projectTitle && setStep(3)}
              className={`flex-1 py-1.5 rounded-xl transition-all ${step === 3 ? 'bg-ncsc-sun text-ncsc-ink ' : 'text-slate-600'}`}
            >
              3. Review & Submit
            </button>
          </div>

          {/* Step 1: Student Details */}
          {step === 1 && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Student Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Priyanshu Sharma"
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
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Class / Grade *</label>
                  <input
                    type="text"
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    placeholder="e.g. Class 10"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">T-Shirt Size</label>
                  <select
                    value={tshirtSize}
                    onChange={(e) => setTshirtSize(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                  >
                    <option value="S">S (36)</option>
                    <option value="M">M (38)</option>
                    <option value="L">L (40)</option>
                    <option value="XL">XL (42)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">School Name & City *</label>
                <input
                  type="text"
                  placeholder="e.g. Kendriya Vidyalaya No. 1, Bhubaneswar"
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
                    placeholder="Parent / Guardian Name"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Guardian Contact Phone *</label>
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
                  Next: Project Details <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Project Details */}
          {step === 2 && (
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Project Title *</label>
                <input
                  type="text"
                  placeholder="e.g. AI-Assisted Detection of Crop Diseases via Drone Imagery"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Scientific Theme / Category *</label>
                  <select
                    value={projectCategory}
                    onChange={(e) => setProjectCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white focus:border-ncsc-ink"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Guide Teacher Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Sunita Patra"
                    value={guideTeacher}
                    onChange={(e) => setGuideTeacher(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Project Abstract & Methodology Summary
                </label>
                <textarea
                  rows={4}
                  placeholder="Summarize the core scientific question, hypothesis, methodology, and experimental results..."
                  value={projectSummary}
                  onChange={(e) => setProjectSummary(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Team Size</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Project Report PDF</label>
                  <div className="border border-dashed border-black/10 rounded-full p-2.5 text-center cursor-pointer hover:bg-ncsc-paper">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                      className="hidden"
                      id="report-file"
                    />
                    <label
                      htmlFor="report-file"
                      className="cursor-pointer text-slate-500 flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5 text-ncsc-teal" />
                      <span>{fileName || 'Upload PDF Report'}</span>
                    </label>
                  </div>
                </div>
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
                  disabled={!projectTitle || !guideTeacher}
                  onClick={() => setStep(3)}
                  className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 disabled:opacity-50 text-ncsc-ink font-semibold px-5 py-2.5 rounded-full text-xs transition-colors"
                >
                  Next: Review & Submit <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Submit */}
          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div className="bg-ncsc-paper rounded-xl p-4 border border-black/[0.04] space-y-3">
                <h4 className="font-semibold text-slate-800 text-xs text-ncsc-teal">Participant Summary</h4>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400">Name:</span> <strong className="text-slate-900">{fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Class:</span>{' '}
                    <strong className="text-slate-900">{studentClass}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">School:</span> <strong className="text-slate-900">{school}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Phone:</span>{' '}
                    <strong className="text-slate-900">{guardianPhone}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">T-Shirt:</span>{' '}
                    <strong className="text-slate-900">{tshirtSize}</strong>
                  </div>
                </div>

                <h4 className="font-semibold text-slate-800 text-xs text-ncsc-teal pt-2 border-t border-black/[0.07]">
                  Project Details
                </h4>
                <div className="space-y-1.5 text-slate-600">
                  <div>
                    <span className="text-slate-400">Title:</span>{' '}
                    <strong className="text-slate-900">{projectTitle}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Category:</span>{' '}
                    <strong className="text-slate-900">{projectCategory}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Guide Teacher:</span>{' '}
                    <strong className="text-slate-900">{guideTeacher}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Team Size:</span>{' '}
                    <strong className="text-slate-900">{teamSize} Student(s)</strong>
                  </div>
                </div>
              </div>

              <div className="bg-ncsc-sky-soft border border-transparent rounded-xl p-3 text-blue-900 text-xs">
                Student will be created with status <strong>Pre-Registered by Mentor</strong>. On physical arrival at
                IIIT Naya Raipur, the Registration Desk will verify identity and issue the final Digital ID and QR
                lanyard.
              </div>

              <div className="pt-3 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex items-center gap-1.5 border border-black/[0.07] text-slate-600 font-semibold px-4 py-2 rounded-xl text-xs"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-6 py-2.5 rounded-full text-xs transition-colors"
                >
                  {submitting ? (
                    'Pre-Registering...'
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Confirm Pre-Registration
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: How it works */}
        <div className="glass rounded-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-ncsc-navy font-serif font-semibold text-sm">
            <Shield className="w-4 h-4 text-ncsc-teal" />
            <span>How Pre-Registration Works</span>
          </div>

          <div className="space-y-3 text-xs text-slate-600">
            <div className="flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-teal-100 text-ncsc-teal font-semibold flex items-center justify-center shrink-0 text-[11px]">
                1
              </span>
              <p>Mentor inputs student, school, and project summary in advance.</p>
            </div>
            <div className="flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-teal-100 text-ncsc-teal font-semibold flex items-center justify-center shrink-0 text-[11px]">
                2
              </span>
              <p>Record appears on Registration Desk queues under your State filter.</p>
            </div>
            <div className="flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-teal-100 text-ncsc-teal font-semibold flex items-center justify-center shrink-0 text-[11px]">
                3
              </span>
              <p>Desk operator verifies school credentials, issues ID kit and marks physical check-in.</p>
            </div>
            <div className="flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-teal-100 text-ncsc-teal font-semibold flex items-center justify-center shrink-0 text-[11px]">
                4
              </span>
              <p>Participant can immediately sign in to the Student App via issued ID.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
