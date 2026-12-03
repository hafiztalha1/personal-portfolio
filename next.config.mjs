import { readFileSync } from "node:fs"

const profile = JSON.parse(readFileSync(new URL("./content/data/profile.json", import.meta.url), "utf8"))

// The site's short profile addresses (content/profile.ts profilePaths). Temporary
// redirects, so a changed username is picked up without browsers caching the old one.
const profileRedirects = [
  ["/linkedin", profile.links.linkedin.href],
  ["/github", profile.links.github.href],
  ["/upwork", profile.links.upwork],
  ["/x", profile.links.x],
]
  .filter(([, destination]) => destination)
  .map(([source, destination]) => ({ source, destination, permanent: false }))

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Covers are served at 90 so screenshots and text stay sharp.
  images: { qualities: [75, 90] },
  // One address for search engines: the old vercel.app address moves to the real domain.
  async redirects() {
    return [...profileRedirects, { source: "/:path*", has: [{ type: "host", value: "hafiz-talha.vercel.app" }], destination: "https://www.hafiztalha.net/:path*", permanent: true }]
  },
}

export default nextConfig
