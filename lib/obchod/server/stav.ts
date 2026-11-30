// Změna stavu platby na jednom místě: zápis + e-mail, a to jen jednou.

import type { Objednavka, StavPlatby } from "../objednavka";
import { posliZaplaceno } from "./posta";
import { jeHttps, uloz, zaklad, zapis } from "./uloziste";

// `sCookie` = požadavek přišel z prohlížeče zákazníka, takže se přepíše
// i jeho cookie. Oznámení brány a správa zapisují jen do databáze.
export async function zmenPlatbu(
  o: Objednavka,
  stav: StavPlatby,
  req: Request,
  sCookie: boolean,
  brana?: string,
) {
  if (o.platba.stav === stav) return;
  const predtim = o.platba.stav;
  o.platba = { ...o.platba, stav, ...(brana ? { brana } : {}) };
  if (sCookie) await uloz(o, jeHttps(req));
  else await zapis(o);
  if (stav === "zaplaceno" && predtim !== "zaplaceno")
    await posliZaplaceno(o, zaklad(req));
}
