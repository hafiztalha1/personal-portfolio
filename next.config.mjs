/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Covers are served at 90 so screenshots and text stay sharp.
  images: { qualities: [75, 90] },
  // One address for search engines: the old vercel.app address moves to the real domain.
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "hafiz-talha.vercel.app" }], destination: "https://www.hafiztalha.net/:path*", permanent: true }]
  },
}

export default nextConfig
