import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "export",
  basePath: "",
  // GitHub Pages 对 /path 请求不会自动回退到 /path.html，用目录形式输出更稳妥
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
