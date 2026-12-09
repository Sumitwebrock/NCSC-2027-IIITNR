import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Modal } from '../common/Modal';
import { Camera, Keyboard, AlertCircle } from 'lucide-react';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
  title?: string;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  title = 'Scan Participant ID Card'
}) => {
  const [manualId, setManualId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [useCamera, setUseCamera] = useState(true);

  useEffect(() => {
    if (!isOpen || !useCamera) return;

    let scanner: Html5QrcodeScanner | null = null;
    try {
      scanner = new Html5QrcodeScanner(
        'reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true
        },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          scanner?.clear();
          onScanSuccess(decodedText);
          onClose();
        },
        (errorMessage) => {
          // Normal scan frame skip, no need to alert
        }
      );
    } catch (err: any) {
      console.warn('Camera scanner init failed:', err);
      setError('Could not access camera device. Please use manual entry fallback.');
      setUseCamera(false);
    }

    return () => {
      try {
        scanner?.clear();
      } catch (e) {}
    };
  }, [isOpen, useCamera]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    onScanSuccess(manualId.trim());
    setManualId('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="md">
      <div className="flex flex-col items-center">
        {/* Toggle between Camera and Manual */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-4 text-xs font-medium w-full">
          <button
            type="button"
            onClick={() => setUseCamera(true)}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              useCamera ? 'bg-white text-ncsc-navy  font-semibold' : 'text-slate-500'
            }`}
          >
            <Camera className="w-4 h-4" /> Camera Scanner
          </button>
          <button
            type="button"
            onClick={() => setUseCamera(false)}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              !useCamera ? 'bg-white text-ncsc-navy  font-semibold' : 'text-slate-500'
            }`}
          >
            <Keyboard className="w-4 h-4" /> Manual Entry
          </button>
        </div>

        {useCamera ? (
          <div className="w-full flex flex-col items-center">
            <div id="reader" className="w-full rounded-xl overflow-hidden border border-black/[0.07]"></div>
            <p className="mt-2 text-xs text-slate-500">
              Hold the QR code firmly inside the scan viewfinder
            </p>
          </div>
        ) : (
          <form onSubmit={handleManualSubmit} className="w-full space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Enter Participant ID or Token
              </label>
              <input
                type="text"
                placeholder="e.g. NCSC-CG-0142"
                value={manualId}
                onChange={(e) => setManualId(e.target.value.toUpperCase())}
                className="w-full px-4 py-2.5 rounded-2xl border border-black/10 font-mono text-sm focus:ring-2 focus:ring-ncsc-ink/10 focus:outline-none focus:border-ncsc-ink"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="w-full bg-ncsc-sun hover:brightness-95 text-ncsc-ink font-semibold py-2.5 rounded-xl text-sm transition-colors"
            >
              Verify Participant
            </button>
          </form>
        )}

        {error && (
          <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </Modal>
  );
};
