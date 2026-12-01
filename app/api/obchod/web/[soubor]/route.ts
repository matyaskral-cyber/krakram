import { kategorie, produkty } from "@/lib/obchod/produkty";
import { nastaveni } from "@/lib/obchod/server/nastaveni";
import { DOMENA } from "@/lib/obchod/znacka";

export const dynamic = "force-dynamic";

const WEB = `https://${DOMENA}`;

// robots.txt a sitemap.xml e-shopu. Na doméně e-shopu sem požadavky
// přesměruje proxy.ts; soubory v /public patří stránkám prodejen.
export async function GET(_: Request, { params }: { params: Promise<{ soubor: string }> }) {
  const { soubor } = await params;

  if (soubor === "robots.txt") {
    const text = nastaveni.indexovat
      ? `User-agent: *\nAllow: /\nDisallow: /obchod/pokladna\nDisallow: /obchod/objednavka/\nDisallow: /obchod/sprava\nDisallow: /obchod/platba/\nDisallow: /api/\n\nSitemap: ${WEB}/sitemap.xml\n`
      : "User-agent: *\nDisallow: /\n";
    return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
  }

  if (soubor === "sitemap.xml" && nastaveni.indexovat) {
    const cesty = [
      "/obchod",
      "/obchod/sortiment",
      ...kategorie.map((k) => `/obchod/sortiment?k=${k.id}`),
      ...produkty.map((p) => `/obchod/produkt/${p.slug}`),
      "/obchod/doprava-a-platba",
      "/obchod/overeni-veku",
      "/obchod/vraceni-zbozi",
      "/obchod/obchodni-podminky",
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${cesty
      .map((c) => `  <url><loc>${WEB}${c.replace(/&/g, "&amp;")}</loc></url>`)
      .join("\n")}\n</urlset>\n`;
    return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
  }

  return new Response("Nenalezeno.", { status: 404 });
}
