// Kde objednávka žije.
//
// S databází (viz db.ts): objednávka je uložená na serveru, vidí ji obsluha
// ve správě a brána má kam potvrdit platbu. Zákazník se k ní dostane buď
// z prohlížeče, ve kterém objednal (podepsaná cookie), nebo odkazem z e-mailu
// (podepsaný klíč v adrese).
// Bez databáze: celá objednávka je jen v podepsané cookie zákazníka. Stačí to
// na předvedení nákupu, ne na ostrý provoz.

import { DOMENA } from "@/lib/obchod/znacka";
import { randomInt } from "node:crypto";
import { cookies } from "next/headers";
import type { Objednavka } from "../objednavka";
import { db, dbZapnuta } from "./db";
import { otisk, over, podepis } from "./podpis";

const klic = (cislo: string) => `kk-o-${cislo}`;
const MESIC = 60 * 60 * 24 * 30;
const SEZNAM = "kk:objednavky";
const zaznam = (cislo: string) => `kk:o:${cislo}`;

export const jeHttps = (req: Request) =>
  (req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol).startsWith(
    "https",
  );

// Klíč do odkazu v e-mailu: bez něj (a bez cookie) objednávku nikdo neuvidí.
export const klicObjednavky = (cislo: string) => otisk(`objednavka:${cislo}`);

// Číslo objednávky slouží i jako variabilní symbol: jen číslice, nejvýš deset.
// RRMMDD + pořadí ten den. S databází jde o číselnou řadu, takže se číslo
// nemůže opakovat; bez ní jsou poslední čtyři číslice náhodné.
export async function noveCislo() {
  const d = new Date(Date.now() + 3600e3); // zhruba český čas
  const dva = (n: number) => String(n).padStart(2, "0");
  const den =
    dva(d.getUTCFullYear() % 100) + dva(d.getUTCMonth() + 1) + dva(d.getUTCDate());
  if (!dbZapnuta()) return den + String(randomInt(0, 10000)).padStart(4, "0");
  const rada = `kk:rada:${den}`;
  const poradi = await db<number>("INCR", rada);
  if (poradi === 1) await db("EXPIRE", rada, 3 * 86400);
  if (poradi > 9999) throw new Error("číselná řada na dnešek je vyčerpaná");
  return den + String(poradi).padStart(4, "0");
}

// Zápis jen do databáze (oznámení brány, správa): bez cookie zákazníka.
export async function zapis(o: Objednavka) {
  if (!dbZapnuta()) return;
  await db("SET", zaznam(o.cislo), JSON.stringify(o));
  await db("ZADD", SEZNAM, new Date(o.vytvoreno).getTime(), o.cislo);
}

export async function uloz(o: Objednavka, https: boolean) {
  await zapis(o);
  // S databází stačí v cookie číslo objednávky, zbytek se čte ze serveru.
  (await cookies()).set(klic(o.cislo), podepis(dbZapnuta() ? { cislo: o.cislo } : o), {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    maxAge: MESIC,
  });
  // Stopa v logu serveru. Bez osobních údajů.
  console.info(
    `[obchod] objednávka ${o.cislo}: ${o.ceny.celkem} Kč, platba ${o.platba.id}/${o.platba.stav}, doprava ${o.doprava.id}, věk ${o.vek.zpusob}`,
  );
}

export async function nactiZDatabaze(cislo: string): Promise<Objednavka | null> {
  if (!dbZapnuta() || !/^\d{10}$/.test(cislo)) return null;
  const s = await db<string | null>("GET", zaznam(cislo));
  return s ? (JSON.parse(s) as Objednavka) : null;
}

// Objednávka pro zákazníka: jen s cookie z jeho prohlížeče, nebo s klíčem
// z odkazu v e-mailu.
export async function nacti(cislo: string, k?: string): Promise<Objednavka | null> {
  if (!/^\d{10}$/.test(cislo)) return null;
  const c = over<Partial<Objednavka>>((await cookies()).get(klic(cislo))?.value);
  const zCookie = c?.cislo === cislo;
  if (dbZapnuta()) {
    if (!zCookie && k !== klicObjednavky(cislo)) return null;
    return nactiZDatabaze(cislo);
  }
  return zCookie && c.polozky ? (c as Objednavka) : null;
}

// Poslední objednávky pro správu, nejnovější první.
export async function seznam(kolik = 100): Promise<Objednavka[]> {
  if (!dbZapnuta()) return [];
  const cisla = await db<string[]>("ZRANGE", SEZNAM, 0, kolik - 1, "REV");
  if (!cisla.length) return [];
  const data = await db<(string | null)[]>("MGET", ...cisla.map(zaznam));
  return data.flatMap((s) => (s ? [JSON.parse(s) as Objednavka] : []));
}

// Brzda proti zneužití (třeba rozesílání potvrzení na cizí e-maily):
// nejvýš `max` pokusů za hodinu z jedné adresy. Bez databáze nebrzdí.
// Adresu bereme z hlavičky, kterou nastavuje hosting (x-real-ip), ne z první
// položky x-forwarded-for, tu si může odesílatel napsat sám.
async function pocitadlo(klic: string, max: number) {
  const k = `kk:limit:${klic}:${Math.floor(Date.now() / 3600e3)}`;
  const n = await db<number>("INCR", k);
  if (n === 1) await db("EXPIRE", k, 3700);
  return n <= max;
}

export async function vLimitu(req: Request, co: string, max: number) {
  if (!dbZapnuta()) return true;
  const ip =
    req.headers.get("x-real-ip") ??
    (req.headers.get("x-forwarded-for") ?? "?").split(",").pop()!.trim();
  return pocitadlo(`${co}:${otisk(ip)}`, max);
}

// Strop pro všechny dohromady, nezávisle na adrese (hádání hesla do správy).
export async function vLimituCelkem(co: string, max: number) {
  if (!dbZapnuta()) return true;
  return pocitadlo(`${co}:vse`, max);
}

// Požadavek musí přijít z našeho webu, ne z cizí stránky.
export function zNasehoWebu(req: Request) {
  const puvod = req.headers.get("origin");
  if (!puvod) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(puvod).host === host;
  } catch {
    return false;
  }
}

// Adresa, pod kterou zákazník web vidí (za proxy Vercelu není v req.url).
// Adresa webu do odkazů v e-mailech a přesměrování. Hlavičce Host věříme jen
// tehdy, když je to některá z našich domén; jinak by šlo podstrčit cizí adresu
// a dostat přes ni odkaz s klíčem k objednávce.
export function zaklad(req: Request) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  if (process.env.NODE_ENV !== "production")
    return `${jeHttps(req) ? "https" : "http"}://${host}`;
  const e = process.env;
  const nase = [
    DOMENA,
    `www.${DOMENA}`,
    "krakram.com",
    "www.krakram.com",
    e.VERCEL_URL,
    e.VERCEL_BRANCH_URL,
    e.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  if (nase.includes(host.toLowerCase())) return `https://${host.toLowerCase()}`;
  return `https://${e.VERCEL_ENV === "preview" && e.VERCEL_URL ? e.VERCEL_URL : DOMENA}`;
}
