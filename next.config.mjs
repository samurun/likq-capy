/** @type {import('next').NextConfig} */
const nextConfig = {
  // Served under /capybara on likqmusic.com — every route and asset must
  // live under that prefix.
  basePath: "/capybara",
  // Disable the built-in image optimizer: with basePath set, <Image>
  // prepends /capybara to the optimizer endpoint but not the inner url=
  // param, causing 404s under @opennextjs/cloudflare.
  images: { unoptimized: true },
  experimental: {
    optimizePackageImports: ["radix-ui", "motion", "lucide-react"],
  },
}

export default nextConfig
