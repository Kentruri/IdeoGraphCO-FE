import type { NextConfig } from "next";

/**
 * Cabeceras de seguridad de todas las rutas. La CSP cubre lo que no depende de
 * los scripts: nadie puede meter el sitio en un iframe, cambiar la base de sus
 * enlaces ni desviar sus formularios. Una CSP de scripts con nonces obligaría a
 * generar cada página en el servidor. HSTS ya lo envía Vercel.
 */
const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value:
      "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
  },
  // Para navegadores sin `frame-ancestors`.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/(.*)", headers: SECURITY_HEADERS }],
  images: {
    // Las fotos vienen de los medios del corpus (83 dominios, más sus CDN
    // como i0.wp.com), así que se acepta cualquier host. http incluido:
    // el optimizador las sirve desde el mismo origen, sin contenido mixto.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
};

export default nextConfig;
