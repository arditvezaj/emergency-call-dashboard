/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    // Logos and photos are sent as base64 (up to 5 MB before encoding)
    serverActions: { bodySizeLimit: "8mb" },
  },
}

export default nextConfig
