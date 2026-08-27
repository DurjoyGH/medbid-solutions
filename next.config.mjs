// next.config.mjs

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  output: 'standalone',
  reactStrictMode: true,
  images: {
    domains: ["res.cloudinary.com", "picsum.photos"],
  },
};

export default nextConfig;
