/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  // Pages are served through server.js, which also adds the security headers.
  eslint: { ignoreDuringBuilds: true }
};

export default nextConfig;
