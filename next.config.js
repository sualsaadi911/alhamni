/** @type {import('next').NextConfig} */

// ترويسات أمان لكل الصفحات. سياسة CSP هنا لا تقيّد السكربتات أو الأنماط (حتى لا تكسر الموقع)،
// بل تمنع تضمين الموقع في إطار (clickjacking) وتغلق object/base/form-action.
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig = {
  poweredByHeader: false,
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: ["firebasestorage.googleapis.com", "picsum.photos", "images.unsplash.com"]
      .map(hostname => ({ protocol: "https", hostname })),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

module.exports = nextConfig;
