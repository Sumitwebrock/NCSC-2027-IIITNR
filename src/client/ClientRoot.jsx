import { useEffect } from 'react';
import App from './App';
import WelcomeSplash from './components/common/WelcomeSplash';
import './services/push'; // registers the install-prompt listener early

/** Browser entry for the portals: registers the service worker, then renders the app. */
export default function ClientRoot() {
  useEffect(() => {
    // Production only: in `next dev` a caching worker would serve stale hot-reload chunks.
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('Service worker not registered', err));
    }
    // In development, remove any worker left from an earlier install so the phone shows the latest code.
    else if (process.env.NODE_ENV !== 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
    }
  }, []);
  return (
    <>
      <App />
      <WelcomeSplash />
    </>
  );
}
