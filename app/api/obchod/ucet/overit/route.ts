import { prihlas, ucetZeZetonu, ulozUcet, uctyZapnute } from "@/lib/obchod/server/ucty";
import { jeHttps, zaklad } from "@/lib/obchod/server/uloziste";

export const dynamic = "force-dynamic";

// Odkaz z potvrzovacího e-mailu: účet začne platit a zákazník je přihlášený.
export async function GET(req: Request) {
  if (!uctyZapnute()) return new Response("Nedostupné.", { status: 404 });
  const u = await ucetZeZetonu(new URL(req.url).searchParams.get("t") ?? undefined, "overeni");
  if (!u) return Response.redirect(`${zaklad(req)}/obchod/ucet?chyba=odkaz`, 303);
  const novy = u.overen ? u : { ...u, overen: true };
  if (!u.overen) await ulozUcet(novy);
  await prihlas(novy, jeHttps(req));
  return Response.redirect(`${zaklad(req)}/obchod/ucet?ok=potvrzeno`, 303);
}
