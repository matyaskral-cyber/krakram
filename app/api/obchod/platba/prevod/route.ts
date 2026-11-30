import { fioZapnuto, prevodDorazil } from "@/lib/obchod/server/fio";
import { zmenPlatbu } from "@/lib/obchod/server/stav";
import { nacti } from "@/lib/obchod/server/uloziste";

export const dynamic = "force-dynamic";

// Stránka se stavem objednávky se sem ptá, jestli už převod dorazil.
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  const o = await nacti(u.get("c") ?? "", u.get("k") ?? undefined);
  if (!o || o.platba.id !== "prevod") return Response.json({ zaplaceno: false });
  if (o.platba.stav === "zaplaceno") return Response.json({ zaplaceno: true });
  if (o.vyrizeni?.stav === "zruseno") return Response.json({ zaplaceno: false });
  try {
    if (fioZapnuto() && (await prevodDorazil(o.cislo, o.ceny.celkem, o.vytvoreno))) {
      // bez cookie: odkaz z e-mailu může běžet v jiném prohlížeči
      await zmenPlatbu(o, "zaplaceno", req, false, "Fio");
      return Response.json({ zaplaceno: true });
    }
  } catch (e) {
    console.error("[obchod] Fio API neodpovídá", e);
  }
  return Response.json({ zaplaceno: false, hlida: fioZapnuto() });
}
