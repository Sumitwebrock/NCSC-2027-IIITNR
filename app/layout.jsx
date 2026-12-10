import '@fontsource-variable/figtree';
import '../src/client/index.css';

export const metadata = {
  title: 'NCSC Portal · IIIT Naya Raipur',
  description: 'National Child Science Congress (NCSC) Digital Management Platform hosted at IIIT Naya Raipur',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/favicon.svg', apple: '/icon-192.png' },
  appleWebApp: { capable: true, title: 'NCSC 2026', statusBarStyle: 'default' },
  other: { 'mobile-web-app-capable': 'yes' }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#F5F5F2'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="text-ncsc-ink antialiased">{children}</body>
    </html>
  );
}
