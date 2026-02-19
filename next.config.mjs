/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [],
  },
  experimental: {
    serverComponentsExternalPackages: ['@react-pdf/renderer', 'pdf-parse'],
  },
  // Note: App Router API routes use the Web Fetch API (no body parser).
  // File upload size is limited by the platform (Vercel default: 4.5MB for
  // Hobby, 50MB for Pro). For local dev there is no enforced limit.
};

export default nextConfig;
