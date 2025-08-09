/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.s3.amazonaws.com" },
      { protocol: "https", hostname: "s3.*.amazonaws.com" },
      // Add your custom bucket host if needed
      // { protocol: "https", hostname: "my-bucket-name.s3.ap-south-1.amazonaws.com" }
    ],
  },
}

export default nextConfig
