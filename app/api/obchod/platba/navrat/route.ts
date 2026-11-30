import { brana, jeUkazkova } from "@/lib/obchod/server/platba";
import { zmenPlatbu } from "@/lib/obchod/server/stav";
import { nacti, zaklad } from "@/lib/obchod/server/uloziste";

export const dynamic = "force-dynamic";

// Sem brána vrátí zákazníka po platbě. Tomu, co stojí v adrese, se nevěří:
// stav platby si e-shop vyžádá přímo od brány a teprve ten zapíše.
export async function GET(req: Request) {
  const cislo = new URL(req.url).searchParams.get("c") ?? "";
  const zpet = `${zaklad(req)}/obchod/objednavka/${cislo}`;
  const o = await nacti(cislo);

  if (o?.platba.idPlatby && o.platba.stav !== "zaplaceno" && !jeUkazkova()) {
    try {
      await zmenPlatbu(o, await brana().stav(o.platba.idPlatby), req, true);
    } catch (e) {
      console.error("[obchod] stav platby se nepodařilo zjistit", e);
    }
  }
  return Response.redirect(zpet, 303);
}
