/** @type {import('next').NextConfig} */
const nextConfig = {
  // React compiler disabled (requires babel-plugin-react-compiler package)
  // Install with: npm install babel-plugin-react-compiler
  // reactCompiler: true,

  // Turbopack configuration (required to silence webpack warning in Next.js 16)
  turbopack: {},

  // TypeScript configuration
  typescript: {
    // Set to false in production, true during development for better DX
    ignoreBuildErrors: false,
  },

  // Image optimization
  images: {
    unoptimized: true, // For static export if needed
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },

  // Environment variables
  env: {
    NEXT_PUBLIC_APP_NAME: 'ProjectFlow',
  },

  // Headers for security
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ]
  },

  // Redirects (optional - add as needed)
  async redirects() {
    return [
      // Example:
      // {
      //   source: '/old-page',
      //   destination: '/new-page',
      //   permanent: true,
      // },
    ]
  },

  // Rewrites (optional)
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [],
    }
  },

  // Optimize for production
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,

  // NOTE: i18n is NOT supported in App Router
  // If you need internationalization, use next-intl or similar packages
  // Documentation: https://nextjs.org/docs/app/building-your-application/routing/internationalization
}

export default nextConfig