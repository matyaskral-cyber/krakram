// Měření návštěvnosti e-shopu bez cookies a bez cizích služeb.
// Do prohlížeče se nic neukládá. Návštěvníka poznáme jen během jednoho dne
// podle otisku (tajemství + den + IP + prohlížeč); samotná IP se nikam
// nezapisuje a druhý den už otisk nejde spojit s tím předchozím.
// Ukládají se jen součty po dnech: zobrazení, návštěvy, zdroje, kampaně,
// stránky a kroky nákupu. Chyba měření nikdy nesmí shodit nákup.

import { dbZapnuta } from "./db";
import { otisk } from "./podpis";

const e = process.env;
const ADRESA = e.KV_REST_API_URL || e.UPSTASH_REDIS_REST_URL || "";
const TOKEN = e.KV_REST_API_TOKEN || e.UPSTASH_REDIS_REST_TOKEN || "";

type Prikaz = (string | number)[];

// Víc příkazů jedním dotazem (Upstash REST /pipeline).
async function davka(prikazy: Prikaz[]): Promise<unknown[]> {
  if (!prikazy.length) return [];
  const odpoved = await fetch(`${ADRESA}/pipeline`, {
    method: "POST",
    headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(prikazy),
    cache: "no-store",
  });
  if (!odpoved.ok) throw new Error(`měření: ${odpoved.status}`);
  const data = (await odpoved.json()) as { result?: unknown; error?: string }[];
  return data.map((x) => x.result);
}

// Den podle českého času, např. 2026-12-01.
export const den = (d = new Date()) =>
  d.toLocaleDateString("sv-SE", { timeZone: "Europe/Prague" });

const K = (d: string) => `kk:m:${d}`;

const ROBOT =
  /bot|crawl|spider|slurp|facebookexternalhit|meta-externalagent|preview|headless|lighthouse|pingdom|uptime|curl|wget|python|node-fetch|axios/i;

function ip(req: Request) {
  return (
    req.headers.get("x-real-ip") ??
    (req.headers.get("x-forwarded-for") ?? "?").split(",").pop()!.trim()
  );
}

const navstevnik = (req: Request, d: string) =>
  otisk(`navstevnik:${d}:${ip(req)}:${req.headers.get("user-agent") ?? ""}`);

export const jeRobot = (req: Request) => ROBOT.test(req.headers.get("user-agent") ?? "");

// Odkud návštěva přišla: nejdřív značky v odkazu (utm), pak odkazující web.
export function zdroj(hledani: string, ref: string): { zdroj: string; kampan: string } {
  let p: URLSearchParams;
  try {
    p = new URLSearchParams(hledani);
  } catch {
    p = new URLSearchParams();
  }
  const cist = (k: string) => (p.get(k) ?? "").toLowerCase().trim().slice(0, 40);
  const kampan = cist("utm_campaign");
  const s = cist("utm_source");
  const m = cist("utm_medium");
  if (s) {
    const placene = /paid|cpc|ads?$|reklama/.test(m);
    return { zdroj: placene ? `${s} (reklama)` : s, kampan };
  }
  if (p.has("fbclid")) return { zdroj: "facebook", kampan };
  if (p.has("gclid")) return { zdroj: "google (reklama)", kampan };
  let host = "";
  try {
    host = new URL(ref).hostname.replace(/^www\./, "");
  } catch {
    return { zdroj: "přímo", kampan };
  }
  if (!host || host.endsWith("herbkram.cz")) return { zdroj: "přímo", kampan };
  if (host.includes("instagram")) return { zdroj: "instagram", kampan };
  if (host.includes("facebook") || host === "fb.com" || host === "m.me")
    return { zdroj: "facebook", kampan };
  if (/(^|\.)google\./.test(host)) return { zdroj: "google", kampan };
  if (host.includes("seznam")) return { zdroj: "seznam", kampan };
  if (host.includes("bing")) return { zdroj: "bing", kampan };
  return { zdroj: host.slice(0, 60), kampan };
}

const UDALOSTI = ["kosik"] as const;
export type Udalost = (typeof UDALOSTI)[number];
export const jeUdalost = (x: unknown): x is Udalost =>
  typeof x === "string" && (UDALOSTI as readonly string[]).includes(x);

// Zobrazení stránky (vstup = první stránka návštěvy) nebo událost z prohlížeče.
export async function zaznamenej(
  req: Request,
  v: { cesta?: string; vstup?: boolean; hledani?: string; ref?: string; udalost?: Udalost },
) {
  if (!dbZapnuta() || jeRobot(req)) return;
  try {
    const d = den();
    const k = K(d);
    const kdo = navstevnik(req, d);
    const prikazy: Prikaz[] = [];
    if (v.udalost) {
      prikazy.push(["HINCRBY", k, v.udalost, 1]);
    } else if (v.cesta) {
      const cesta = v.cesta.split("?")[0].slice(0, 160);
      prikazy.push(["HINCRBY", k, "zobrazeni", 1], ["PFADD", `${k}:lide`, kdo]);
      prikazy.push(["ZINCRBY", `${k}:stranky`, 1, cesta]);
      if (cesta.startsWith("/obchod/produkt/")) prikazy.push(["HINCRBY", k, "produkt", 1]);
      if (cesta.startsWith("/obchod/pokladna")) prikazy.push(["HINCRBY", k, "pokladna", 1]);
      if (v.vstup) {
        const z = zdroj(v.hledani ?? "", v.ref ?? "");
        prikazy.push(["HINCRBY", k, "navstevy", 1], ["ZINCRBY", `${k}:zdroje`, 1, z.zdroj]);
        if (z.kampan) prikazy.push(["ZINCRBY", `${k}:kampane`, 1, `${z.zdroj} / ${z.kampan}`]);
        // Objednávka se připíše poslednímu zdroji, který nebyl „přímo“.
        const kl = `kk:m:zdroj:${kdo}`;
        prikazy.push(
          z.zdroj === "přímo"
            ? ["SET", kl, z.zdroj, "NX", "EX", 172800]
            : ["SET", kl, z.zdroj, "EX", 172800],
        );
      }
    }
    await davka(prikazy);
  } catch (chyba) {
    console.error("[obchod] měření", chyba);
  }
}

// Dokončená objednávka: počet, tržba a odkud zákazník přišel.
export async function zaznamenejObjednavku(req: Request, castka: number) {
  if (!dbZapnuta()) return;
  try {
    const d = den();
    const k = K(d);
    const [z] = await davka([["GET", `kk:m:zdroj:${navstevnik(req, d)}`]]);
    await davka([
      ["HINCRBY", k, "objednavky", 1],
      ["HINCRBY", k, "trzba", Math.round(castka)],
      ["ZINCRBY", `${k}:obj_zdroje`, 1, typeof z === "string" ? z : "neznámo"],
    ]);
  } catch (chyba) {
    console.error("[obchod] měření objednávky", chyba);
  }
}

export type Den = {
  den: string;
  lide: number;
  navstevy: number;
  zobrazeni: number;
  produkt: number;
  kosik: number;
  pokladna: number;
  objednavky: number;
  trzba: number;
  zdroje: Record<string, number>;
  objZdroje: Record<string, number>;
  kampane: Record<string, number>;
  stranky: Record<string, number>;
};

const naMapu = (x: unknown): Record<string, number> => {
  const a = Array.isArray(x) ? x : [];
  const m: Record<string, number> = {};
  for (let i = 0; i + 1 < a.length; i += 2) m[String(a[i])] = Number(a[i + 1]);
  return m;
};

// Součty za posledních `dni` dní, od nejnovějšího.
export async function statistiky(dni = 30): Promise<Den[]> {
  if (!dbZapnuta()) return [];
  const dny = Array.from({ length: dni }, (_, i) => den(new Date(Date.now() - i * 864e5)));
  const prikazy: Prikaz[] = [];
  for (const d of dny) {
    const k = K(d);
    prikazy.push(
      ["HGETALL", k],
      ["PFCOUNT", `${k}:lide`],
      ["ZRANGE", `${k}:zdroje`, 0, -1, "WITHSCORES"],
      ["ZRANGE", `${k}:obj_zdroje`, 0, -1, "WITHSCORES"],
      ["ZRANGE", `${k}:kampane`, 0, -1, "WITHSCORES"],
      ["ZRANGE", `${k}:stranky`, 0, 49, "REV", "WITHSCORES"],
    );
  }
  const v = await davka(prikazy);
  return dny.map((d, i) => {
    const h = naMapu(v[i * 6]);
    return {
      den: d,
      lide: Number(v[i * 6 + 1]) || 0,
      navstevy: h.navstevy || 0,
      zobrazeni: h.zobrazeni || 0,
      produkt: h.produkt || 0,
      kosik: h.kosik || 0,
      pokladna: h.pokladna || 0,
      objednavky: h.objednavky || 0,
      trzba: h.trzba || 0,
      zdroje: naMapu(v[i * 6 + 2]),
      objZdroje: naMapu(v[i * 6 + 3]),
      kampane: naMapu(v[i * 6 + 4]),
      stranky: naMapu(v[i * 6 + 5]),
    };
  });
}

// Klíč pro stažení čísel skriptem (Bearer). Odvozený z tajemství e-shopu,
// na serveru ho spočítá: printf mereni-export | openssl dgst -sha256 -hmac "$OBCHOD_TAJEMSTVI" -binary | base64 | tr '+/' '-_' | tr -d '=' | cut -c1-24
export const klicExportu = () => otisk("mereni-export");
