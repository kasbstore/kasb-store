import type { NextConfig } from "next";

/* Static export: every locale and product page is prerendered, so the whole
   storefront can be served from a CDN with no Node runtime. Client-side state
   (cart, checkout, order history) lives in the browser. */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
