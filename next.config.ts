import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
    ].join("; "),
  },
];

const isDev = process.env.NODE_ENV === "development";
const over18 = Boolean(process.env.OVER18_KLIC);
const zasilkovna = Boolean(process.env.NEXT_PUBLIC_ZASILKOVNA_KLIC);

const nextConfig: NextConfig = {
  // Pro vlastní server: samostatný balík se serverem (nasazeni/nasadit.sh).
  output: process.env.NEXT_STANDALONE ? "standalone" : undefined,
  // Fotky produktů z PML (veřejný sklad). Přes optimalizaci Vercelu, takže
  // PML vidí jen pár dotazů a ne každého návštěvníka.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "pml-system.cz", pathname: "/verejne/v1/obrazek/**" },
      // lokální PML při vývoji
      ...(isDev
        ? [{ protocol: "http" as const, hostname: "127.0.0.1", pathname: "/verejne/v1/obrazek/**" }]
        : []),
    ],
    dangerouslyAllowLocalIP: isDev,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      // Obrázky e-shopu si prohlížeč smí pamatovat den a týden je ukazovat ze
      // zásoby, zatímco si na pozadí stáhne novou verzi.
      {
        source: "/obchod/:cesta*.(webp|svg|png|jpg)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      // Pokladna e-shopu smí načíst widget ověření věku (Ověř18) a mapu
      // Zásilkovny, ale jen když jsou služby zapnuté klíčem. Zbytek webu
      // zůstává zavřený.
      ...(over18 || zasilkovna
        ? [
            {
              source: "/obchod/:stranka(pokladna|ucet)",
              headers: [
                {
                  key: "Content-Security-Policy",
                  value: [
                    "default-src 'self'",
                    `script-src 'self' 'unsafe-inline' 'unsafe-eval'${over18 ? " https://api.over18.cz" : ""}${zasilkovna ? " https://widget.packeta.com" : ""}`,
                    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com${over18 ? " https://api.over18.cz" : ""}`,
                    "font-src 'self' https://fonts.gstatic.com",
                    `img-src 'self' data: blob:${over18 ? " https://api.over18.cz" : ""}`,
                    `connect-src 'self'${over18 ? " https://api.over18.cz" : ""}${zasilkovna ? " https://widget.packeta.com" : ""}`,
                    `frame-src${over18 ? " https://api.over18.cz https://www.over18.cz" : ""}${zasilkovna ? " https://widget.packeta.com https://backup.widget.packeta.com" : ""}`,
                  ].join("; "),
                },
              ],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
