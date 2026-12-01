import { timingSafeEqual } from "node:crypto";
import {
  jeUdalost,
  klicExportu,
  statistiky,
  zaznamenej,
} from "@/lib/obchod/server/mereni";
import { prihlasen } from "@/lib/obchod/server/sprava";
import { zNasehoWebu } from "@/lib/obchod/server/uloziste";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

// Prohlížeč posílá zobrazení stránky nebo událost (navigator.sendBeacon).
export async function POST(req: Request) {
  if (!zNasehoWebu(req)) return new Response(null, { status: 204 });
  let t: Record<string, unknown> = {};
  try {
    const surove = await req.text();
    if (surove.length > 2000) return new Response(null, { status: 204 });
    t = JSON.parse(surove);
  } catch {
    return new Response(null, { status: 204 });
  }
  const cesta = text(t.cesta, 200);
  if (jeUdalost(t.udalost)) {
    await zaznamenej(req, { udalost: t.udalost });
  } else if (cesta.startsWith("/obchod") && !cesta.startsWith("/obchod/sprava")) {
    await zaznamenej(req, {
      cesta,
      vstup: t.vstup === true,
      hledani: text(t.hledani, 600),
      ref: text(t.ref, 400),
    });
  }
  return new Response(null, { status: 204 });
}

// Čísla za posledních N dní: přihlášená správa, nebo skript s klíčem.
export async function GET(req: Request) {
  const auth = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(auth);
  const b = Buffer.from(klicExportu());
  const sKlicem = a.length === b.length && timingSafeEqual(a, b);
  if (!sKlicem && !(await prihlasen()))
    return Response.json({ chyba: "Bez přihlášení." }, { status: 401 });
  const dni = Math.min(Math.max(Number(new URL(req.url).searchParams.get("dni")) || 30, 1), 120);
  return Response.json(
    { dni: await statistiky(dni) },
    { headers: { "cache-control": "no-store" } },
  );
}
