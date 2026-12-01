import { prihlasen } from "@/lib/obchod/server/sprava";
import { nactiZDatabaze } from "@/lib/obchod/server/uloziste";
import { stitek, zasilkovnaZapnuta } from "@/lib/obchod/server/zasilkovna";

export const dynamic = "force-dynamic";

// Štítek Zásilkovny k objednávce (PDF A6). Jen pro přihlášenou obsluhu.
export async function GET(req: Request) {
  if (!zasilkovnaZapnuta() || !(await prihlasen()))
    return new Response("Nedostupné.", { status: 404 });
  const o = await nactiZDatabaze(new URL(req.url).searchParams.get("c") ?? "");
  if (!o?.zasilka) return new Response("Zásilka k objednávce není.", { status: 404 });
  try {
    const pdf = await stitek(o.zasilka.id);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `inline; filename="stitek-${o.cislo}.pdf"`,
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    console.error("[obchod] štítek Zásilkovny", e instanceof Error ? e.message : e);
    return new Response("Štítek se nepodařilo stáhnout.", { status: 502 });
  }
}
