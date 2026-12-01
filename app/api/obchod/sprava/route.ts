import { posliOdeslano, posliZruseno } from "@/lib/obchod/server/posta";
import { hesloSedi, odhlas, prihlas, prihlasen, spravaZapnuta } from "@/lib/obchod/server/sprava";
import { zmenPlatbu } from "@/lib/obchod/server/stav";
import { odeberBody, vratKredit, vratSlevu } from "@/lib/obchod/server/ucty";
import {
  jeHttps,
  nactiZDatabaze,
  vLimitu,
  vLimituCelkem,
  zaklad,
  zapis,
  zNasehoWebu,
} from "@/lib/obchod/server/uloziste";
import { podejZasilku, zasilkovnaZapnuta } from "@/lib/obchod/server/zasilkovna";

export const dynamic = "force-dynamic";

// Všechny úkony správy: přihlášení, odhlášení a změny stavu objednávky.
export async function POST(req: Request) {
  if (!spravaZapnuta() || !zNasehoWebu(req))
    return new Response("Nedostupné.", { status: 404 });
  const zpet = (p = "") => Response.redirect(`${zaklad(req)}/obchod/sprava${p}`, 303);
  const data = await req.formData();
  const akce = String(data.get("akce") ?? "");

  if (akce === "prihlasit") {
    if (!(await vLimitu(req, "sprava", 10)) || !(await vLimituCelkem("sprava", 40)))
      return zpet("?chyba=limit");
    if (!hesloSedi(String(data.get("heslo") ?? ""))) return zpet("?chyba=heslo");
    await prihlas(jeHttps(req));
    return zpet();
  }
  if (!(await prihlasen())) return zpet();
  if (akce === "odhlasit") {
    await odhlas();
    return zpet();
  }

  const o = await nactiZDatabaze(String(data.get("c") ?? ""));
  if (!o) return zpet();
  const ted = new Date().toISOString();

  if (akce === "podat" && zasilkovnaZapnuta() && !o.vyrizeni && !o.zasilka) {
    try {
      o.zasilka = await podejZasilku(o);
      await zapis(o);
    } catch (e) {
      const proc = e instanceof Error ? e.message : "neznámá chyba";
      console.error(`[obchod] Zásilkovna, objednávka ${o.cislo}: ${proc}`);
      return zpet(`?chyba=zasilka&c=${o.cislo}&proc=${encodeURIComponent(proc.slice(0, 200))}`);
    }
    return zpet();
  }

  if (akce === "zaplaceno" && o.vyrizeni?.stav !== "zruseno") {
    await zmenPlatbu(o, "zaplaceno", req, false, o.platba.brana ?? "ručně");
  } else if (akce === "odeslano" && !o.vyrizeni) {
    o.vyrizeni = { stav: "odeslano", kdy: ted };
    await zapis(o);
    await posliOdeslano(o, zaklad(req));
  } else if (akce === "zrusit" && !o.vyrizeni) {
    o.vyrizeni = { stav: "zruseno", kdy: ted };
    await zapis(o);
    if (o.ucet && o.ceny.sleva) await vratSlevu(o.ucet, o.cislo);
    if (o.ucet && o.ceny.odmena) await vratKredit(o.ucet, o.ceny.odmena);
    await odeberBody(o);
    await posliZruseno(o);
  }
  return zpet();
}
