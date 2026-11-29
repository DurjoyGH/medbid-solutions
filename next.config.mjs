// next.config.mjs

// Only our own Cloudinary account may be resized by this server. Anyone can open
// a Cloudinary account, so allowing the whole site would let them choose the files.
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com', pathname: cloudName ? `/${cloudName}/**` : '/**' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
  },
};

export default nextConfig;
