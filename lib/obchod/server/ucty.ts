// Účty zákazníků. Účet je uložený v databázi pod otiskem e-mailu, přihlášení
// drží podepsaná cookie. K účtu se váže ověření věku (stačí ho udělat jednou
// a platí na všech zařízeních), sleva na první nákup a souhlas s novinkami.
// Bez databáze a bez odesílání e-mailů jsou účty vypnuté.

import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db, dbZapnuta } from "./db";
import { otisk, over, podepis } from "./podpis";
import { postaZapnuta } from "./posta";
import { bodyZa, odmenyMezi, SAMOLEPKA_OD_KC, type VzhledKarty } from "../vernost";
import type { Objednavka } from "../objednavka";

const scrypt = promisify(scryptCb) as (heslo: string, sul: Buffer, delka: number) => Promise<Buffer>;

export const SLEVA_ZA_REGISTRACI = 10; // % ze zboží při prvním nákupu
export const HESLO_MIN = 8;
const COOKIE = "kk-ucet";
const DNI = 30;
// Jak dlouho platí ověření věku uložené u účtu.
const VEK_DNI = 365 * 2;

export type Ucet = {
  id: string;
  email: string;
  jmeno: string;
  prijmeni: string;
  telefon?: string;
  heslo: string; // sůl:otisk (scrypt); prázdné, dokud si ho majitel e-mailu nenastaví
  vytvoreno: string;
  // e-mail potvrzený tím, že si majitel přes odkaz nastavil heslo
  overen: boolean;
  // souhlas s novinkami e-mailem a kdy byl dán (nebo odvolán)
  novinky: boolean;
  novinkyKdy?: string;
  vek?: { metoda: string; kdy: string };
  // vzhled věrnostní kartičky, který si zákazník zvolil
  karta?: VzhledKarty;
};

export const uctyZapnute = () => dbZapnuta() && postaZapnuta();

export const cistyEmail = (s: unknown) => (typeof s === "string" ? s.trim().toLowerCase().slice(0, 80) : "");
export const emailOk = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(s);
export const ucetId = (email: string) => otisk(`ucet:${email}`);
const klic = (id: string) => `kk:ucet:${id}`;
const klicSlevy = (id: string) => `kk:ucet:${id}:sleva`;
const klicObjednavek = (id: string) => `kk:ucet:${id}:o`;

export async function nactiUcet(id: string): Promise<Ucet | null> {
  if (!dbZapnuta() || !/^[\w-]{24}$/.test(id)) return null;
  const s = await db<string | null>("GET", klic(id));
  return s ? (JSON.parse(s) as Ucet) : null;
}

export async function ulozUcet(u: Ucet) {
  await db("SET", klic(u.id), JSON.stringify(u));
}

// Založí účet; false = pod tímhle e-mailem už existuje.
export async function zalozUcet(u: Ucet) {
  const ok = (await db("SET", klic(u.id), JSON.stringify(u), "NX")) === "OK";
  if (ok) await db("ZADD", "kk:ucty", new Date(u.vytvoreno).getTime(), u.id);
  return ok;
}

export async function hesloOtisk(heslo: string) {
  const sul = randomBytes(16);
  return `${sul.toString("base64url")}:${(await scrypt(heslo, sul, 64)).toString("base64url")}`;
}

export async function hesloSedi(heslo: string, ulozene: string) {
  const [sul, otisk64] = ulozene.split(":");
  if (!sul || !otisk64) return false;
  const a = Buffer.from(otisk64, "base64url");
  const b = await scrypt(heslo, Buffer.from(sul, "base64url"), a.length);
  return a.length === b.length && timingSafeEqual(a, b);
}

// --- přihlášení -----------------------------------------------------------

// Přihlášení je podepsaný balíček s vlastním typem, aby se za něj nedal
// vydávat odkaz z e-mailu, a s otiskem hesla, takže po změně hesla přestanou
// platit všechna dřívější přihlášení.
export async function prihlas(u: Ucet, https: boolean) {
  (await cookies()).set(COOKIE, podepis({ typ: "relace", id: u.id, kdy: Date.now(), s: stopa(u) }), {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    maxAge: DNI * 86400,
  });
}

export async function odhlas() {
  (await cookies()).delete(COOKIE);
}

export async function prihlasenyUcet(): Promise<Ucet | null> {
  if (!uctyZapnute()) return null;
  const c = over<{ typ?: string; id?: string; kdy?: number; s?: string }>(
    (await cookies()).get(COOKIE)?.value,
  );
  if (c?.typ !== "relace" || !c.id || !c.kdy || Date.now() - c.kdy > DNI * 864e5) return null;
  const u = await nactiUcet(c.id);
  if (!u?.overen || c.s !== stopa(u)) return null;
  return u;
}

// --- odkazy z e-mailů -----------------------------------------------------
// Podepsaný odkaz s omezenou platností. U potvrzení účtu a změny hesla je
// v něm i otisk současného hesla, takže po jakékoli změně hesla přestane platit.

// registrace = první nastavení hesla po založení účtu (platí déle než změna hesla)
type Ucel = "registrace" | "heslo" | "novinky";
const PLATNOST: Record<Ucel, number> = { registrace: 48 * 3600e3, heslo: 2 * 3600e3, novinky: 3650 * 864e5 };
function stopa(u: Ucet) {
  return otisk(`heslo:${u.heslo}`).slice(0, 10);
}

export const odkazZeton = (u: Ucet, ucel: Ucel) =>
  podepis({ typ: "odkaz", id: u.id, ucel, kdy: Date.now(), ...(ucel !== "novinky" ? { s: stopa(u) } : {}) });

// Odkaz na nastavení hesla: z registrace i ze „zapomněl jsem heslo“.
export async function ucetProHeslo(zeton: string | undefined) {
  return (await ucetZeZetonu(zeton, "registrace")) ?? (await ucetZeZetonu(zeton, "heslo"));
}

export async function ucetZeZetonu(zeton: string | undefined, ucel: Ucel): Promise<Ucet | null> {
  const z = over<{ typ?: string; id?: string; ucel?: string; kdy?: number; s?: string }>(zeton);
  if (z?.typ !== "odkaz" || !z.id || z.ucel !== ucel || !z.kdy || Date.now() - z.kdy > PLATNOST[ucel]) return null;
  const u = await nactiUcet(z.id);
  if (!u) return null;
  if (ucel !== "novinky" && z.s !== stopa(u)) return null;
  return u;
}

// --- ověření věku u účtu ---------------------------------------------------

export function vekUctu(u: Ucet | null) {
  if (!u?.vek) return null;
  const stari = Date.now() - new Date(u.vek.kdy).getTime();
  return stari >= 0 && stari < VEK_DNI * 864e5 ? u.vek : null;
}

// --- sleva na první nákup ----------------------------------------------------

export async function slevaVolna(u: Ucet | null) {
  if (!u) return false;
  return !(await db<string | null>("GET", klicSlevy(u.id)));
}

// Zabere slevu pro objednávku; false = už ji mezitím použila jiná.
export async function zaberSlevu(u: Ucet, cislo: string) {
  return (await db("SET", klicSlevy(u.id), cislo, "NX")) === "OK";
}

// Zrušená objednávka slevu vrátí (jen když ji zabrala ona).
export async function vratSlevu(id: string, cislo: string) {
  if ((await db<string | null>("GET", klicSlevy(id))) === cislo) await db("DEL", klicSlevy(id));
}

// --- věrnostní kartička -------------------------------------------------------
// Body i koruny odměn jsou v databázi jako čísla, se kterými se počítá
// atomicky (INCRBY), takže dvě souběžné objednávky nic nerozhodí.

const klicBodu = (id: string) => `kk:ucet:${id}:body`;
const klicKreditu = (id: string) => `kk:ucet:${id}:kredit`;
const klicSamolepek = (id: string) => `kk:ucet:${id}:samolepky`;

export async function stavKarty(id: string) {
  const [body, kredit, samolepky] = await db<(string | null)[]>(
    "MGET",
    klicBodu(id),
    klicKreditu(id),
    klicSamolepek(id),
  );
  return {
    body: Math.max(0, Number(body ?? 0)),
    kredit: Math.max(0, Number(kredit ?? 0)),
    // kolik samolepek si zákazník nákupy vysloužil
    samolepky: Math.max(0, Number(samolepky ?? 0)),
  };
}

// Zaplacená objednávka: připíše body a případné odměny za nové úrovně.
// Vrací, kolik bodů připsala (zapíše se k objednávce, ať se nepřipíšou dvakrát).
export async function pripisBody(o: Objednavka) {
  if (!o.ucet || o.body !== undefined) return 0;
  const zaplaceno = o.ceny.zbozi - (o.ceny.sleva ?? 0) - (o.ceny.odmena ?? 0);
  const n = bodyZa(zaplaceno);
  if (n <= 0) return 0;
  const po = await db<number>("INCRBY", klicBodu(o.ucet), n);
  // za větší nákup navíc samolepka na kartičku
  if (zaplaceno >= SAMOLEPKA_OD_KC) {
    await db("INCRBY", klicSamolepek(o.ucet), 1);
    o.samolepka = true;
  }
  const odmena = odmenyMezi(po - n, po);
  if (odmena > 0) await db("INCRBY", klicKreditu(o.ucet), odmena);
  return n;
}

// Zrušená zaplacená objednávka: body zpět a s nimi i odměny za úrovně, o které
// zákazník zrušením přišel (pokud je mezitím neutratil).
export async function odeberBody(o: Objednavka) {
  if (!o.ucet || !o.body) return;
  const po = await db<number>("DECRBY", klicBodu(o.ucet), o.body);
  if (po < 0) await db("SET", klicBodu(o.ucet), 0);
  if (o.samolepka && (await db<number>("DECRBY", klicSamolepek(o.ucet), 1)) < 0)
    await db("SET", klicSamolepek(o.ucet), 0);
  const odmena = odmenyMezi(Math.max(0, po), po + o.body);
  if (odmena > 0) {
    const kredit = await db<number>("DECRBY", klicKreditu(o.ucet), odmena);
    if (kredit < 0) await db("SET", klicKreditu(o.ucet), 0);
  }
}

// Odměnu z kartičky si objednávka zabere; vrací, kolik korun opravdu dostala.
export async function zaberKredit(id: string, kc: number) {
  if (kc <= 0) return 0;
  const po = await db<number>("DECRBY", klicKreditu(id), kc);
  if (po >= 0) return kc;
  await db("INCRBY", klicKreditu(id), kc); // mezitím ji použila jiná objednávka
  return 0;
}

export async function vratKredit(id: string, kc: number) {
  if (kc > 0) await db("INCRBY", klicKreditu(id), kc);
}

// --- objednávky účtu ---------------------------------------------------------

export async function pripisObjednavku(id: string, cislo: string) {
  await db("LPUSH", klicObjednavek(id), cislo);
}

export async function objednavkyUctu(id: string, kolik = 30) {
  return db<string[]>("LRANGE", klicObjednavek(id), 0, kolik - 1);
}

// Počty pro správu: kolik je účtů a kolik z nich chce novinky.
export async function prehledUctu() {
  if (!dbZapnuta()) return { ucty: 0 };
  return { ucty: await db<number>("ZCARD", "kk:ucty") };
}
