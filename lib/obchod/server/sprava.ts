// Přihlášení do správy objednávek: jedno heslo pro obsluhu
// (OBCHOD_SPRAVA_HESLO), po přihlášení podepsaná cookie na 12 hodin.

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { dbZapnuta } from "./db";
import { over, podepis } from "./podpis";

const COOKIE = "kk-sprava";
const HODIN = 12;

export const spravaZapnuta = () =>
  dbZapnuta() && (process.env.OBCHOD_SPRAVA_HESLO ?? "").length >= 10;

export function hesloSedi(pokus: string) {
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(pokus), h(process.env.OBCHOD_SPRAVA_HESLO ?? ""));
}

export async function prihlas(https: boolean) {
  (await cookies()).set(COOKIE, podepis({ sprava: true, kdy: Date.now() }), {
    httpOnly: true,
    sameSite: "strict",
    secure: https,
    path: "/",
    maxAge: HODIN * 3600,
  });
}

export async function odhlas() {
  (await cookies()).delete(COOKIE);
}

export async function prihlasen() {
  if (!spravaZapnuta()) return false;
  const c = over<{ sprava?: boolean; kdy?: number }>(
    (await cookies()).get(COOKIE)?.value,
  );
  return Boolean(c?.sprava && c.kdy && Date.now() - c.kdy < HODIN * 3600e3);
}
