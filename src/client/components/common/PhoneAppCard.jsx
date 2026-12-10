import React, { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Download, Share, Smartphone, X } from 'lucide-react';
import {
  getPushState,
  enablePush,
  sendTestPush,
  isIOS,
  isStandalone,
  canPromptInstall,
  onInstallAvailabilityChange,
  promptInstall
} from '../../services/push';
import { useNotifications } from '../../context/NotificationContext';

const DISMISS_KEY = 'ncsc_phone_card_dismissed';

function usePhoneAppState() {
  const [push, setPush] = useState(() => getPushState());
  const [installable, setInstallable] = useState(canPromptInstall());
  useEffect(() => onInstallAvailabilityChange(() => setInstallable(canPromptInstall())), []);
  return { push, setPush, installable };
}

/**
 * Student home card: walks the student through installing the app and turning on
 * notifications. Disappears once both are done (or when dismissed).
 */
export const PhoneAppCard = () => {
  const { push, setPush, installable } = usePhoneAppState();
  const { addToast } = useNotifications();
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === '1');

  const standalone = isStandalone();
  const allDone = push === 'granted' && (standalone || !installable);
  if (dismissed || allDone) return null;

  const turnOn = async () => {
    setBusy(true);
    try {
      const next = await enablePush();
      setPush(next);
      if (next === 'granted') {
        await sendTestPush().catch(() => {});
        addToast('success', 'Notifications on', 'You will get announcements and updates on this phone.');
      } else if (next === 'denied') {
        addToast('warning', 'Notifications blocked', 'Allow notifications for this site in your phone settings.');
      }
    } catch (e) {
      addToast('error', 'Could not turn on notifications', e?.message || 'Please try again');
    } finally {
      setBusy(false);
    }
  };

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  };

  return (
    <div className="glass rounded-2xl border-ncsc-teal/30 p-4 relative">
      <button
        onClick={dismiss}
        className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-center gap-2 mb-2">
        <Smartphone className="w-5 h-5 text-ncsc-teal" />
        <h3 className="font-semibold text-sm text-slate-900">Get the NCSC app on your phone</h3>
      </div>

      {push === 'ios-needs-install' ? (
        <div className="text-xs text-slate-600 space-y-1.5">
          <p>On iPhone, add the app to your Home Screen to get notifications:</p>
          <ol className="list-decimal ml-4 space-y-1">
            <li>
              Tap <Share className="w-3.5 h-3.5 inline -mt-0.5" /> <b>Share</b> at the bottom of Safari
            </li>
            <li>
              Choose <b>Add to Home Screen</b>, then <b>Add</b>
            </li>
            <li>
              Open <b>NCSC 2026</b> from your Home Screen and come back here
            </li>
          </ol>
        </div>
      ) : (
        <div className="space-y-2">
          {!standalone && installable && (
            <button
              onClick={() => promptInstall()}
              className="w-full flex items-center justify-center gap-2 bg-ncsc-sun text-ncsc-ink text-xs font-semibold py-2.5 rounded-xl"
            >
              <Download className="w-4 h-4" /> Install app
            </button>
          )}
          {push === 'default' && (
            <button
              onClick={turnOn}
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 bg-ncsc-sun text-ncsc-ink text-xs font-semibold py-2.5 rounded-xl disabled:opacity-60"
            >
              <Bell className="w-4 h-4" /> {busy ? 'Turning on…' : 'Turn on notifications'}
            </button>
          )}
          {push === 'denied' && (
            <p className="text-xs text-amber-700 bg-ncsc-sun-soft rounded-lg p-2">
              Notifications are blocked. Open your phone <b>Settings → Notifications</b> (or the browser's site
              settings) and allow them for this site.
            </p>
          )}
          {push === 'unsupported' && (
            <p className="text-xs text-slate-500">
              This browser can't show notifications. Use Chrome on Android, or Safari on iPhone (iOS 16.4+).
            </p>
          )}
          <p className="text-[11px] text-slate-500">
            Announcements, ticket replies, new workshops and results will reach you even when the app is closed.
          </p>
        </div>
      )}
    </div>
  );
};

/** Staff header button: turn notifications on, or send a test once they are on. */
export const NotificationBellButton = () => {
  const { push, setPush } = usePhoneAppState();
  const { addToast } = useNotifications();
  const [busy, setBusy] = useState(false);

  if (push === 'unsupported') return null;

  const onClick = async () => {
    setBusy(true);
    try {
      if (push === 'granted') {
        await sendTestPush();
        addToast('info', 'Test sent', 'You should see a notification on this device.');
      } else if (push === 'ios-needs-install') {
        addToast(
          'info',
          'Add to Home Screen first',
          'On iPhone: Share → Add to Home Screen, then open the app from there.'
        );
      } else if (push === 'denied') {
        addToast('warning', 'Notifications blocked', 'Allow notifications for this site in browser / phone settings.');
      } else {
        const next = await enablePush();
        setPush(next);
        if (next === 'granted')
          addToast('success', 'Notifications on', 'New tickets and announcements will alert this device.');
      }
    } catch (e) {
      addToast('error', 'Notifications', e?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const Icon = push === 'granted' ? BellRing : push === 'denied' ? BellOff : Bell;
  const label = push === 'granted' ? 'Notifications on (send test)' : 'Turn on notifications';
  return (
    <button
      onClick={onClick}
      disabled={busy}
      title={label}
      aria-label={label}
      className={`p-2 rounded-lg transition-colors ${push === 'granted' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-500 hover:bg-slate-100'}`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
};

export { isIOS };
