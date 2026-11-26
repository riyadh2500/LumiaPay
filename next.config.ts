import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  // Prevent Circle Web SDK from being bundled server-side
  serverExternalPackages: ['@circle-fin/w3s-pw-web-sdk'],
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Don't bundle Circle Web SDK on server
      config.externals = config.externals || []
      config.externals.push('@circle-fin/w3s-pw-web-sdk')
    }
    return config
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
    ]
  },
}

export default nextConfig