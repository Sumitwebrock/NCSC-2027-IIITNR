import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Student } from '../../types';
import { DigitalIDCard } from '../../components/qr/DigitalIDCard';
import { WifiOff, ShieldCheck } from 'lucide-react';

export const StudentDigitalId: React.FC = () => {
  const [student, setStudent] = useState<Student | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    async function loadCard() {
      try {
        const data = await api.getStudentIdCard();
        setStudent(data.student);
        setQrDataUrl(data.qrDataUrl);
        // Cache to local storage for offline support
        localStorage.setItem('cached_student_id', JSON.stringify(data.student));
        localStorage.setItem('cached_student_qr', data.qrDataUrl);
      } catch (err) {
        console.warn('Network fetch failed, attempting offline cache restore:', err);
        const cachedStudent = localStorage.getItem('cached_student_id');
        const cachedQr = localStorage.getItem('cached_student_qr');
        if (cachedStudent && cachedQr) {
          setStudent(JSON.parse(cachedStudent));
          setQrDataUrl(cachedQr);
        }
      } finally {
        setLoading(false);
      }
    }

    loadCard();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (loading) return <div className="py-20 text-center text-xs text-slate-500">Generating secure ID card...</div>;
  if (!student) return <div className="py-20 text-center text-xs text-slate-500">ID card data unavailable</div>;

  return (
    <div className="space-y-4">
      {isOffline && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-800 rounded-xl p-3 text-xs flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Offline Mode Active · Displaying verified offline cached ID card</span>
        </div>
      )}

      <DigitalIDCard student={student} qrDataUrl={qrDataUrl} />

      <div className="glass rounded-card p-4 text-xs text-slate-600 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <ShieldCheck className="w-4 h-4 text-ncsc-teal" />
          <span>Security & Usage Instructions</span>
        </div>
        <ul className="list-disc pl-5 space-y-1 text-slate-500 text-[11px]">
          <li>Present this Digital ID at registration desks, hostel warden desks, and mess entrances.</li>
          <li>The QR code contains a cryptographically verified security token unique to your registration.</li>
          <li>This ID is stored locally on this device and can be viewed even without active internet connection.</li>
        </ul>
      </div>
    </div>
  );
};
