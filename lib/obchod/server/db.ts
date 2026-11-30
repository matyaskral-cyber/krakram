// Databáze objednávek: Upstash Redis přes REST (ve Vercelu se přidá jako
// integrace „Upstash for Redis“, proměnné se doplní samy). Bez knihovny,
// jen fetch. Bez databáze žije objednávka dál jen v cookie zákazníka.

import { nastaveni } from "./nastaveni";

const e = process.env;
const ADRESA = e.KV_REST_API_URL || e.UPSTASH_REDIS_REST_URL || "";
const TOKEN = e.KV_REST_API_TOKEN || e.UPSTASH_REDIS_REST_TOKEN || "";

// Jen s vlastním tajemstvím: jím se podepisují odkazy na objednávky.
export const dbZapnuta = () => Boolean(ADRESA && TOKEN && nastaveni.tajemstvi);

export async function db<T = unknown>(...prikaz: (string | number)[]): Promise<T> {
  const odpoved = await fetch(ADRESA, {
    method: "POST",
    headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(prikaz),
    cache: "no-store",
  });
  if (!odpoved.ok) throw new Error(`databáze: ${odpoved.status}`);
  const data = await odpoved.json();
  if (data.error) throw new Error(`databáze: ${data.error}`);
  return data.result as T;
}
