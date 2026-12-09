import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Student, State } from '../../types';
import { DigitalIDCard } from '../../components/qr/DigitalIDCard';
import { Printer, Download, Filter, Search, CheckCircle2 } from 'lucide-react';

export const RegDeskCards: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [pRes, sRes] = await Promise.all([
          api.searchParticipants({ status: 'REGISTERED' }),
          api.listStatesAndMentors()
        ]);
        setStudents(pRes);
        setStates(sRes.states);
        if (pRes.length > 0) {
          loadStudentCard(pRes[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const loadStudentCard = async (student: Student) => {
    setSelectedStudent(student);
    try {
      // In student ID card generation, payload format
      const qrPayload = JSON.stringify({
        participantId: student.participantId,
        token: student.qrToken,
        name: student.fullName
      });
      // Import dynamic qrcode
      const QRCode = (await import('qrcode')).default;
      const url = await QRCode.toDataURL(qrPayload, { margin: 2, width: 280, color: { dark: '#14284B' } });
      setQrDataUrl(url);
    } catch (e) {}
  };

  const filtered = selectedState
    ? students.filter((s) => s.stateId === selectedState)
    : students;

  const handlePrintBatch = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-semibold text-[28px] tracking-tight text-ncsc-ink">ID Cards & Badge Printing</h1>
          <p className="text-xs text-slate-500">Batch print participant identity lanyards and verified QR cards</p>
        </div>
        <button
          onClick={handlePrintBatch}
          className="flex items-center gap-1.5 bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold px-4 py-2 rounded-full text-xs transition-colors"
        >
          <Printer className="w-4 h-4" /> Batch Print Cards ({filtered.length})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Filter & Queue */}
        <div className="lg:col-span-2 glass rounded-card p-5 space-y-4">
          <div className="flex gap-3">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="px-4 py-2.5 rounded-2xl border border-black/10 text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none bg-white text-slate-700 flex-1 focus:border-ncsc-ink"
            >
              <option value="">All States / UTs</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ncsc-paper border-b border-black/[0.04] text-slate-500 font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Participant ID</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">State</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {filtered.slice(0, 15).map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => loadStudentCard(s)}
                    className={`cursor-pointer transition-colors ${
                      selectedStudent?.id === s.id ? 'bg-teal-50/60 font-semibold' : 'hover:bg-ncsc-paper/70'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono text-ncsc-teal">{s.participantId}</td>
                    <td className="py-2.5 px-3 text-slate-800">{s.fullName}</td>
                    <td className="py-2.5 px-3 text-slate-600">{s.state?.code}</td>
                    <td className="py-2.5 px-3 text-emerald-700">Ready to Print</td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="text-ncsc-teal hover:underline text-[11px]">Preview</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Live Card Preview */}
        <div className="lg:col-span-1 glass rounded-card p-5 flex flex-col items-center">
          <h3 className="font-serif font-semibold text-xs text-slate-400 mb-4">
            Live Badge Preview
          </h3>
          {selectedStudent ? (
            <DigitalIDCard student={selectedStudent} qrDataUrl={qrDataUrl} />
          ) : (
            <div className="text-slate-400 text-xs py-20">Select a student from queue to preview</div>
          )}
        </div>
      </div>
    </div>
  );
};
