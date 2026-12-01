import { NextResponse, type NextRequest } from "next/server";

// Doména e-shopu (herbkram.cz) ukazuje jen e-shop: úvod vede rovnou do
// obchodu a stránky prodejen KraKrám (kratom) na ní nejsou vidět vůbec.
// Na krakram.com se nic nemění.
const DOMENY_ESHOPU = ["herbkram.cz", "www.herbkram.cz"];

export function proxy(req: NextRequest) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "")
    .toLowerCase()
    .replace(/^www\./, "")
    .replace(/:\d+$/, "");
  // Samostatný projekt e-shopu (OBCHOD_JEN_ESHOP=1) ukazuje jen e-shop na
  // všech svých adresách, i na technické adrese hostingu.
  if (process.env.OBCHOD_JEN_ESHOP !== "1" && !DOMENY_ESHOPU.includes(host))
    return NextResponse.next();

  const cesta = req.nextUrl.pathname;
  // Vyhledávačům e-shop podává vlastní robots.txt a mapu stránek.
  if (cesta === "/robots.txt" || cesta === "/sitemap.xml") {
    const cil = req.nextUrl.clone();
    cil.pathname = `/api/obchod/web${cesta}`;
    return NextResponse.rewrite(cil);
  }
  if (cesta === "/obchod" || cesta.startsWith("/obchod/") || cesta.startsWith("/api/obchod/"))
    return NextResponse.next();
  // QR kód na Instagram: herbkram.cz/insta se započítá a pošle návštěvníka dál.
  if (cesta.replace(/\/+$/, "").toLowerCase() === "/insta") {
    const cil = req.nextUrl.clone();
    cil.pathname = "/api/obchod/ven/instagram";
    cil.search = "";
    return NextResponse.rewrite(cil);
  }

  const cil = req.nextUrl.clone();
  cil.pathname = "/obchod";
  // Značky zdroje (utm, fbclid, gclid) přesměrování nesmí ztratit, jinak
  // měření nepozná, odkud návštěva přišla. Ostatní parametry zahodíme.
  const puvodni = req.nextUrl.searchParams;
  const zachovat = new URLSearchParams();
  for (const [k, v] of puvodni)
    if (/^utm_[a-z]+$/.test(k) || k === "fbclid" || k === "gclid") zachovat.set(k, v.slice(0, 200));
  // Krátké odkazy do bia a na stránky: herbkram.cz/ig, herbkram.cz/fb
  const kratky = KRATKE_ODKAZY[cesta.replace(/\/+$/, "").toLowerCase()];
  if (kratky) for (const [k, v] of Object.entries(kratky)) zachovat.set(k, v);
  cil.search = zachovat.toString();
  return NextResponse.redirect(cil, 307);
}

const KRATKE_ODKAZY: Record<string, Record<string, string>> = {
  "/ig": { utm_source: "instagram", utm_medium: "bio" },
  "/fb": { utm_source: "facebook", utm_medium: "stranka" },
  // QR kódy na tiskovinách a v prodejnách; každé místo může mít svůj odkaz
  "/qr": { utm_source: "qr", utm_medium: "tisk" },
};

export const config = {
  // Soubory (obrázky, písma, skripty) a vnitřní cesty Next.js a Vercelu
  // procházejí bez kontroly.
  matcher: ["/((?!_next/|_vercel/|.*\\.[a-zA-Z0-9]+$).*)", "/robots.txt", "/sitemap.xml"],
};
