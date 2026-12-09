import { apiRequest } from './api';

/** What the device can do, so the UI can show the right step. */
export type PushState =
  | 'unsupported'        // old browser
  | 'ios-needs-install'  // iPhone/iPad Safari: must "Add to Home Screen" first (iOS 16.4+)
  | 'denied'             // user blocked notifications in settings
  | 'default'            // not asked yet
  | 'granted';

export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  // iPadOS 13+ reports itself as a Mac; a touch-capable "Mac" that is not Android is an iPad.
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && !/android/i.test(navigator.userAgent));

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;

export function getPushState(): PushState {
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (!supported) return isIOS() && !isStandalone() ? 'ios-needs-install' : 'unsupported';
  if (isIOS() && !isStandalone()) return 'ios-needs-install';
  return Notification.permission as PushState;
}

function urlBase64ToUint8Array(base64: string) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

async function registration() {
  const reg = await navigator.serviceWorker.getRegistration();
  if (reg) return reg;
  return navigator.serviceWorker.ready;
}

/** Ask permission (must be called from a tap) and register this device. */
export async function enablePush(): Promise<PushState> {
  const state = getPushState();
  if (state === 'unsupported' || state === 'ios-needs-install' || state === 'denied') return state;
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission as PushState;
  await syncPushSubscription();
  return 'granted';
}

/** If permission is already granted, make sure the server has this device's current subscription. */
export async function syncPushSubscription(): Promise<boolean> {
  if (getPushState() !== 'granted') return false;
  const reg = await registration();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const { publicKey } = await apiRequest<{ publicKey: string }>('/push/public-key');
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
  }
  await apiRequest('/push/subscribe', { method: 'POST', body: JSON.stringify({ subscription: sub.toJSON() }) });
  return true;
}

/** On sign-out: stop notifications for this account on this device. Pass the token being signed out. */
export async function disablePushForThisDevice(token: string | null) {
  try {
    if (!('serviceWorker' in navigator)) return;
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return;
    if (token) {
      await fetch('/api/push/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ endpoint: sub.endpoint })
      }).catch(() => {});
    }
    await sub.unsubscribe();
  } catch {
    /* best effort */
  }
}

// ---- "Install app" prompt (Android / desktop Chrome, Edge, Samsung Internet)
let deferredInstall: any = null;
const installListeners = new Set<() => void>();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstall = e;
  installListeners.forEach((fn) => fn());
});
window.addEventListener('appinstalled', () => {
  deferredInstall = null;
  installListeners.forEach((fn) => fn());
});
export const canPromptInstall = () => !!deferredInstall;
export const onInstallAvailabilityChange = (fn: () => void) => {
  installListeners.add(fn);
  return () => { installListeners.delete(fn); };
};
export async function promptInstall(): Promise<boolean> {
  if (!deferredInstall) return false;
  deferredInstall.prompt();
  const { outcome } = await deferredInstall.userChoice;
  deferredInstall = null;
  installListeners.forEach((fn) => fn());
  return outcome === 'accepted';
}

export const sendTestPush = () => apiRequest('/push/test', { method: 'POST' });
