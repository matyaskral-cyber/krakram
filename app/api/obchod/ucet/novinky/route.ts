import { ucetZeZetonu, ulozUcet, uctyZapnute } from "@/lib/obchod/server/ucty";
import { zaklad } from "@/lib/obchod/server/uloziste";

export const dynamic = "force-dynamic";

// Odhlášení z novinek odkazem z e-mailu, bez přihlašování.
export async function GET(req: Request) {
  if (!uctyZapnute()) return new Response("Nedostupné.", { status: 404 });
  const u = await ucetZeZetonu(new URL(req.url).searchParams.get("t") ?? undefined, "novinky");
  if (u?.novinky) await ulozUcet({ ...u, novinky: false, novinkyKdy: new Date().toISOString() });
  return Response.redirect(`${zaklad(req)}/obchod/ucet?ok=novinky-odhlaseny`, 303);
}
