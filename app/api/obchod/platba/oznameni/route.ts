import { brana, jeUkazkova } from "@/lib/obchod/server/platba";
import { zmenPlatbu } from "@/lib/obchod/server/stav";
import { nactiZDatabaze } from "@/lib/obchod/server/uloziste";

export const dynamic = "force-dynamic";

// Sem brána na pozadí oznámí změnu stavu platby (i když zákazník zavře okno).
// Oznámení není podepsané, proto se ničemu z adresy nevěří: stav se zjišťuje
// dotazem přímo u brány, a to k platbě, kterou máme zapsanou u objednávky.
export async function GET(req: Request) {
  const cislo = new URL(req.url).searchParams.get("c") ?? "";
  if (jeUkazkova()) return new Response("OK");
  try {
    const o = await nactiZDatabaze(cislo);
    if (o?.platba.id === "karta" && o.platba.idPlatby && o.platba.stav !== "zaplaceno")
      await zmenPlatbu(o, await brana().stav(o.platba.idPlatby), req, false);
  } catch (e) {
    console.error("[obchod] oznámení brány se nepodařilo ověřit", e);
    return new Response("chyba", { status: 500 });
  }
  return new Response("OK");
}
