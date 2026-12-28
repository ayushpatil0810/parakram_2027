import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  serverExternalPackages: ["pdfkit", "exceljs", "pg"],
  outputFileTracingIncludes: {
    "/api/reports": [
      "./node_modules/pdfkit/js/data/**/*",
      "./node_modules/@fontsource/tiro-devanagari-marathi/files/*normal.woff2",
    ],
  },
};

export default nextConfig;
