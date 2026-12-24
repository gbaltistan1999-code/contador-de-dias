import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Exportação estática: o build vai para out/ e pode ser hospedado em qualquer lugar.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  turbopack: { root: projectRoot },
  // Dois layouts raiz (app/(pt) e app/(es)): o 404 global fica em app/global-not-found.tsx.
  experimental: { globalNotFound: true },
};

export default nextConfig;
