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
  if (!DOMENY_ESHOPU.includes(host)) return NextResponse.next();

  const cesta = req.nextUrl.pathname;
  if (cesta === "/obchod" || cesta.startsWith("/obchod/") || cesta.startsWith("/api/obchod/"))
    return NextResponse.next();

  const cil = req.nextUrl.clone();
  cil.pathname = "/obchod";
  cil.search = "";
  return NextResponse.redirect(cil, 307);
}

export const config = {
  // Soubory (obrázky, písma, skripty) a vnitřní cesty Next.js a Vercelu
  // procházejí bez kontroly.
  matcher: ["/((?!_next/|_vercel/|.*\\.[a-zA-Z0-9]+$).*)"],
};
