/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: ["firebasestorage.googleapis.com", "picsum.photos", "images.unsplash.com"]
      .map(hostname => ({ protocol: "https", hostname })),
  },
};

module.exports = nextConfig;
