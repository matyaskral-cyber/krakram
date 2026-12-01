import { zaznamenej } from "@/lib/obchod/server/mereni";

export const dynamic = "force-dynamic";

// Odkazy ven z QR kódů (herbkram.cz/insta). Nejdřív se načtení započítá do
// návštěvnosti jako stránka „/ven/…“, pak návštěvník pokračuje na cíl.
// Cíle jsou jen z tohohle seznamu, jinam se přesměrovat nedá.
const CILE: Record<string, string> = {
  instagram: "https://www.instagram.com/herbkram/",
};

export async function GET(req: Request, { params }: { params: Promise<{ kam: string }> }) {
  const { kam } = await params;
  const cil = CILE[kam];
  if (!cil) return new Response("Nenalezeno.", { status: 404 });
  await zaznamenej(req, { cesta: `/ven/${kam}` });
  return new Response(null, { status: 302, headers: { location: cil, "cache-control": "no-store" } });
}
