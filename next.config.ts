import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The resume PDF reads its fonts from disk, so ship them with that function.
  outputFileTracingIncludes: {
    "/resume/pdf": ["./public/fonts/Web Fonts/Basilia*Italic/*.ttf", "./public/fonts/pdf/*.ttf"],
  },
};

export default nextConfig;
