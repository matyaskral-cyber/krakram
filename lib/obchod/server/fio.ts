// Vlastní „brána“ pro převody: e-shop se přes API Fio banky sám podívá,
// jestli na účet dorazila platba se správným variabilním symbolem a částkou.
// Bez poplatků; s okamžitými platbami je objednávka zaplacená do minuty.
// Zapne se proměnnou FIO_TOKEN (token jen ke čtení, z internetového
// bankovnictví Fio). NAPSÁNO PODLE DOKUMENTACE FIO, NEZKOUŠENO — chybí token.

import { db, dbZapnuta } from "./db";
import { nastaveni } from "./nastaveni";

type Pohyb = { id: string; vs: string; castka: number; mena: string; den: string };

// Fio dovoluje jeden dotaz za 30 s na token, proto se odpověď chvíli drží.
let pamet: { kdy: number; pohyby: Pohyb[] } | null = null;

// Jen s vlastním tajemstvím, skutečným účtem a databází: bez ní nejde
// zaručit, že se variabilní symbol neopakuje a že jedna platba nezaplatí
// dvě objednávky.
export const fioZapnuto = () =>
  dbZapnuta() && Boolean(process.env.FIO_TOKEN && nastaveni.tajemstvi && nastaveni.iban);

async function pohyby(): Promise<Pohyb[]> {
  if (pamet && Date.now() - pamet.kdy < 35_000) return pamet.pohyby;
  const den = (d: Date) => d.toISOString().slice(0, 10);
  const od = den(new Date(Date.now() - 14 * 864e5));
  const odpoved = await fetch(
    `https://fioapi.fio.cz/v1/rest/periods/${process.env.FIO_TOKEN}/${od}/${den(new Date())}/transactions.json`,
    { cache: "no-store" },
  );
  // 409 = ptáme se moc často; vrátíme, co víme z minula
  if (!odpoved.ok) return pamet?.pohyby ?? [];
  const data = await odpoved.json();
  const seznam: Record<string, { value: unknown } | null>[] =
    data?.accountStatement?.transactionList?.transaction ?? [];
  const nove = seznam.map((t) => ({
    id: String(t.column22?.value ?? ""),
    castka: Number(t.column1?.value ?? 0),
    vs: String(t.column5?.value ?? ""),
    mena: String(t.column14?.value ?? ""),
    den: String(t.column0?.value ?? "").slice(0, 10),
  }));
  pamet = { kdy: Date.now(), pohyby: nove };
  return nove;
}

// Dorazila platba k téhle objednávce? Musí sedět variabilní symbol, částka
// přesně na korunu a platba nesmí být starší než objednávka. Pohyb se
// k objednávce trvale zapíše, takže ho nejde použít podruhé.
export async function prevodDorazil(vs: string, castka: number, vytvoreno: string) {
  if (!fioZapnuto()) return false;
  const odDne = vytvoreno.slice(0, 10);
  const kandidati = (await pohyby()).filter(
    (p) =>
      p.id &&
      p.vs.replace(/^0+/, "") === vs.replace(/^0+/, "") &&
      p.mena === "CZK" &&
      Math.round(p.castka * 100) === castka * 100 &&
      p.den >= odDne,
  );
  for (const p of kandidati) {
    const k = `kk:fio:${p.id}`;
    if ((await db<string | null>("SET", k, vs, "NX")) === "OK") return true;
    if ((await db<string | null>("GET", k)) === vs) return true;
  }
  return false;
}
