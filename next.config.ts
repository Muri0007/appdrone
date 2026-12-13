import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** Cabeçalhos de segurança (T1.8). A CSP com nonce é gerada por requisição em src/proxy.ts (ADR-0014). */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Câmera para fotos do modo campo (F7); o resto desligado.
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Proposta pública: o endereço carrega o token, então nada de guardar em cache nem de repassar a outros sites.
      {
        source: "/p/:token",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
  poweredByHeader: false,
  experimental: {
    // Logotipo da empresa vai até 2 MB (bucket org-logos); o padrão das server actions é 1 MB.
    serverActions: { bodySizeLimit: "3mb" },
  },
  // O PDF da proposta lê as fontes de src/assets/fonts em tempo de execução: elas precisam ir junto com a função.
  outputFileTracingIncludes: {
    "/servicos/[id]/propostas/[q]/pdf": ["./src/assets/fonts/**"],
    "/p/[token]/pdf": ["./src/assets/fonts/**"],
  },
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withSerwist(withNextIntl(nextConfig));
