/** @type {import('next').NextConfig} */
const backendHost = process.env.BACKEND_INTERNAL_URL || 'http://backend:8000';

const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendHost.replace(/\/+api\/?$/, '').replace(/\/+$/, '')}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

