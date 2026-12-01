import { createHash } from "node:crypto";
import { db, dbZapnuta } from "@/lib/obchod/server/db";
import { nastaveni } from "@/lib/obchod/server/nastaveni";
import { jeHttps, zNasehoWebu } from "@/lib/obchod/server/uloziste";
import { ulozVek } from "@/lib/obchod/server/vek";

export const dynamic = "force-dynamic";

// Jeden kód smí ověřit jen jeden prohlížeč. Použité kódy (jen jejich otisk)
// se zapisují do databáze na 30 dní; bez databáze je drží paměť serveru.
const pouzite = new Map<string, number>();
const DEN = 864e5;
const klicKodu = (kod: string) =>
  `kk:over18:${createHash("sha256").update(kod).digest("hex").slice(0, 32)}`;

// true = kód je nový a právě jsme si ho zabrali
async function zaber(kod: string) {
  if (dbZapnuta())
    return (await db("SET", klicKodu(kod), "1", "NX", "EX", 30 * 86400)) === "OK";
  if (pouzite.has(kod)) return false;
  const ted = Date.now();
  pouzite.set(kod, ted);
  for (const [k, kdy] of pouzite) if (ted - kdy > DEN) pouzite.delete(k);
  return true;
}

async function uvolni(kod: string) {
  if (dbZapnuta()) await db("DEL", klicKodu(kod)).catch(() => {});
  else pouzite.delete(kod);
}

// Ostré ověření přes Ověř18. Prohlížeč pošle kód, který mu vydal widget;
// tomu se nevěří, výsledek si server vyžádá přímo u služby.
// Postup odpovídá příkladu z administrace Ověř18 (widget + dotaz na výsledek).
const ne = (duvod: string, chyba?: string) => {
  // Do záznamu jde jen důvod, nikdy samotný kód.
  console.warn(`[obchod] Ověř18: neověřeno (${duvod})`);
  return Response.json({ overeno: false, ukazka: false, ...(chyba ? { chyba } : {}) });
};

export async function POST(req: Request) {
  if (nastaveni.vek !== "over18" || !zNasehoWebu(req))
    return Response.json({ chyba: "Nedostupné." }, { status: 404 });

  const { kod } = await req.json().catch(() => ({}));
  // Kód vydává widget; jeho tvar služba nepopisuje, takže jen hlídáme, že to
  // je krátký text bez mezer. Do adresy jde zakódovaný.
  if (typeof kod !== "string" || !/^\S{4,2000}$/.test(kod))
    return ne(`kód v nečekaném tvaru, délka ${typeof kod === "string" ? kod.length : "?"}`);

  // Zabrat hned, ještě před dotazem na službu, ať dva souběžné požadavky
  // se stejným kódem neprojdou oba.
  try {
    if (!(await zaber(kod)))
      return ne(
        "kód už byl použitý",
        "Tohle ověření už bylo použité. Načtěte prosím stránku znovu a ověřte se ještě jednou.",
      );
  } catch (e) {
    console.error("[obchod] databáze neodpovídá", e);
    return Response.json({ chyba: "Ověření teď nejde dokončit." }, { status: 502 });
  }

  try {
    const odpoved = await fetch(
      `https://api.over18.cz/result/${nastaveni.over18Klic}/${encodeURIComponent(kod)}`,
      { cache: "no-store" },
    );
    const data = await odpoved.json();
    // 1 = věk ověřen a je 18+, 2 = ověřen, ale mladší, 0 = neplatné
    if (Number(data.status) !== 1) {
      await uvolni(kod);
      return ne(
        `služba vrátila stav ${data.status}: ${String(data.text ?? "").slice(0, 80)}`,
        Number(data.status) === 2
          ? "Podle ověření vám ještě není 18 let."
          : undefined,
      );
    }
    console.info(`[obchod] Ověř18: ověřeno (${String(data.service ?? "?").slice(0, 30)})`);
  } catch (e) {
    await uvolni(kod);
    console.error("[obchod] Ověř18 neodpovídá", e);
    return Response.json({ chyba: "Ověřovací služba teď neodpovídá." }, { status: 502 });
  }
  const o = await ulozVek("Ověř18", jeHttps(req));
  return Response.json({ overeno: true, ukazka: false, ...o });
}
