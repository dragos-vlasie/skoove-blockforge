import type { NextConfig } from "next";
const mediaOrigin = new URL(process.env.BLOCKFORGE_MEDIA_ORIGIN || "https://media.blox-cms.com");
if (mediaOrigin.protocol !== "https:" || mediaOrigin.username || mediaOrigin.password || mediaOrigin.pathname !== "/" || mediaOrigin.search || mediaOrigin.hash) {
  throw new Error("BLOCKFORGE_MEDIA_ORIGIN must be an HTTPS origin without credentials, path or query.");
}
const config: NextConfig = {
  trailingSlash: true,
  outputFileTracingIncludes: { "/*": ["./content/published.json.gz"] },
  async headers() {
    return [{
      source: "/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    remotePatterns: [{ protocol: "https", hostname: mediaOrigin.hostname, port: mediaOrigin.port, pathname: "/**", search: "" }],
  },
  transpilePackages: ["@blox-cms/sdk", "@blox-cms/preview"],
};
export default config;
