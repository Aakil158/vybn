import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'gjsksevljekcdsgwmnvb.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'vybn.in',
        port: '',
        pathname: '/wp-content/uploads/**',
      },
    ],
    unoptimized: true,
  },
  serverExternalPackages: ['@react-pdf/renderer'],
  async redirects() {
    return [
      {
        source: '/track/bluedart',
        destination: '/track-order',
        permanent: true,
      },
      {
        source: '/track/:id',
        destination: '/track-order?order_number=:id',
        permanent: true,
      },
    ]
  },
}

export default nextConfig;
