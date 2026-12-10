'use client';

import dynamic from 'next/dynamic';

// The portals are a client-side app (React Router, browser-only QR/PDF libraries),
// so every path renders it in the browser; /api is answered by the Express API in server.js.
const ClientRoot = dynamic(() => import('../../src/client/ClientRoot'), { ssr: false });

export default function Page() {
  return <ClientRoot />;
}
