// next.config.mjs

// Only our own Cloudinary account may be resized by this server. Anyone can open
// a Cloudinary account, so allowing the whole site would let them choose the files.
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

const securityHeaders = [
  // browsers remember to use HTTPS only (30 days)
  { key: 'Strict-Transport-Security', value: 'max-age=2592000' },
  // no other website may show these pages inside a frame
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  // The blog used to live at /read-into: old links and search results still arrive.
  async redirects() {
    return [
      { source: '/read-into', destination: '/blog', permanent: true },
      { source: '/read-into/:slug', destination: '/blog/:slug', permanent: true },
      { source: '/admin/read-into', destination: '/admin/blog', permanent: true },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com', pathname: cloudName ? `/${cloudName}/**` : '/**' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
  },
};

export default nextConfig;
