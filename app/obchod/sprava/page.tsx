import type { Metadata } from "next";
import { DOPRAVY, PLATBY, radky, type Objednavka } from "@/lib/obchod/objednavka";
import { kc } from "@/lib/obchod/produkty";
import { prihlasen, spravaZapnuta } from "@/lib/obchod/server/sprava";
import { seznam } from "@/lib/obchod/server/uloziste";
import { sledovani, zasilkovnaZapnuta } from "@/lib/obchod/server/zasilkovna";
import { branches } from "@/lib/pobocky";

export const metadata: Metadata = {
  title: "Správa objednávek",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const kdy = (iso: string) =>
  new Date(iso).toLocaleString("cs-CZ", {
    timeZone: "Europe/Prague",
    day: "numeric",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function stav(o: Objednavka): { text: string; trida: string } {
  if (o.vyrizeni?.stav === "zruseno")
    return { text: "Zrušeno", trida: "bg-ink/10 text-ink-muted" };
  if (o.vyrizeni?.stav === "odeslano")
    return {
      text: o.doprava.id === "odber" ? "Připraveno" : "Odesláno",
      trida: "bg-ink/10 text-ink-muted",
    };
  if (o.platba.stav === "zaplaceno")
    return { text: "Zaplaceno, zabalit", trida: "bg-lime text-pine" };
  if (o.platba.id === "prodejna")
    return { text: "Rezervace, nachystat", trida: "bg-lime text-pine" };
  return { text: "Čeká na platbu", trida: "bg-[#F4C7B8] text-[#5A1A0A]" };
}

function kam(o: Objednavka) {
  const d = DOPRAVY.find((x) => x.id === o.doprava.id)!;
  if (o.doprava.adresa)
    return `${d.nazev}: ${o.doprava.adresa.ulice}, ${o.doprava.adresa.psc} ${o.doprava.adresa.mesto}`;
  const p = branches.find((b) => b.slug === o.doprava.misto);
  return `${d.nazev}: ${p && o.doprava.id === "odber" ? p.city : o.doprava.misto}`;
}

const tlacitko =
  "rounded-full border border-ink/25 px-4 py-2 text-sm font-bold transition-colors hover:bg-pine hover:text-cream";

function Akce({ o, akce, text }: { o: Objednavka; akce: string; text: string }) {
  return (
    <form action="/api/obchod/sprava" method="post">
      <input type="hidden" name="c" value={o.cislo} />
      <input type="hidden" name="akce" value={akce} />
      <button className={tlacitko}>{text}</button>
    </form>
  );
}

export default async function Sprava({
  searchParams,
}: {
  searchParams: Promise<{ chyba?: string; c?: string; proc?: string }>;
}) {
  const obal = "mx-auto max-w-[70rem] px-4 pb-20 pt-10 md:px-8 md:pt-16";
  if (!spravaZapnuta())
    return (
      <div className={obal}>
        <h1 className="text-4xl font-extrabold uppercase tracking-tight">
          Správa objednávek
        </h1>
        <p className="mt-4 text-lg text-ink-soft">
          Správa se zapne, až bude připojená databáze a nastavené heslo.
        </p>
      </div>
    );

  if (!(await prihlasen())) {
    const chyba = (await searchParams).chyba;
    return (
      <div className={obal}>
        <h1 className="text-4xl font-extrabold uppercase tracking-tight">
          Správa objednávek
        </h1>
        <form action="/api/obchod/sprava" method="post" className="mt-6 flex max-w-md gap-3">
          <input type="hidden" name="akce" value="prihlasit" />
          <input
            type="password"
            name="heslo"
            placeholder="Heslo"
            required
            autoFocus
            className="min-w-0 flex-1 rounded-full border border-ink/25 bg-white px-5 py-3 text-base"
          />
          <button className="rounded-full bg-pine px-6 py-3 text-base font-bold text-cream">
            Přihlásit
          </button>
        </form>
        {chyba && (
          <p className="mt-3 !text-base font-bold text-[#8A2A12]">
            {chyba === "limit"
              ? "Moc pokusů. Zkuste to za hodinu."
              : "Heslo nesedí."}
          </p>
        )}
      </div>
    );
  }

  const objednavky = await seznam(150);
  const dotaz = await searchParams;
  const podavani = zasilkovnaZapnuta();
  const kVyrizeni = objednavky.filter(
    (o) => !o.vyrizeni && (o.platba.stav === "zaplaceno" || o.platba.id === "prodejna"),
  ).length;

  return (
    <div className={obal}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold uppercase tracking-tight">
            Správa objednávek
          </h1>
          <p className="mt-2 text-lg text-ink-soft">
            K vyřízení: {kVyrizeni} · celkem {objednavky.length}
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/obchod/sprava/navstevnost" className={tlacitko}>
            Návštěvnost
          </a>
          <form action="/api/obchod/sprava" method="post">
            <input type="hidden" name="akce" value="odhlasit" />
            <button className={tlacitko}>Odhlásit</button>
          </form>
        </div>
      </div>

      {dotaz.chyba === "zasilka" && (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#F4C7B8] px-4 py-3 !text-base font-semibold !leading-snug text-[#5A1A0A]"
        >
          Objednávku {dotaz.c} se nepodařilo podat do Zásilkovny: {dotaz.proc}
        </p>
      )}

      {objednavky.length === 0 && (
        <p className="mt-10 text-lg text-ink-soft">Zatím žádná objednávka.</p>
      )}

      <ul className="mt-8 space-y-4">
        {objednavky.map((o) => {
          const s = stav(o);
          const platba = PLATBY.find((p) => p.id === o.platba.id)!;
          const hotovo = Boolean(o.vyrizeni);
          return (
            <li
              key={o.cislo}
              className={`rounded-3xl bg-cream-dark p-5 md:p-6 ${hotovo ? "opacity-60" : ""}`}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-xl font-extrabold tabular-nums">{o.cislo}</span>
                <span className={`rounded-full px-3 py-1 text-sm font-bold ${s.trida}`}>
                  {s.text}
                </span>
                <span className="text-base text-ink-muted">{kdy(o.vytvoreno)}</span>
                <span className="ml-auto text-xl font-extrabold tabular-nums">
                  {kc(o.ceny.celkem)}
                </span>
              </div>
              <p className="mt-3 !text-base font-bold">
                {radky(o.polozky)
                  .map((r) => `${r.ks}× ${r.produkt.nazev} (${r.v.nazev})`)
                  .join(", ")}
              </p>
              <p className="mt-1 !text-base text-ink-soft">
                {kam(o)} · {platba.nazev}
                {o.vek.zpusob === "prodejna" && (
                  <strong className="font-bold text-[#8A2A12]">
                    {" "}
                    · při výdeji ověřit doklad
                  </strong>
                )}
                {o.vek.zpusob === "online" && " · věk ověřen online"}
              </p>
              <p className="mt-1 !text-base text-ink-soft">
                {o.zakaznik.jmeno} {o.zakaznik.prijmeni} · {o.zakaznik.telefon} ·{" "}
                {o.zakaznik.email}
              </p>
              {o.poznamka && (
                <p className="mt-1 !text-base text-ink-soft">Poznámka: {o.poznamka}</p>
              )}
              {o.zasilka && (
                <p className="mt-2 !text-base font-bold">
                  Zásilka {o.zasilka.carovyKod} ·{" "}
                  <a
                    href={`/api/obchod/sprava/stitek?c=${o.cislo}`}
                    target="_blank"
                    className="underline underline-offset-4"
                  >
                    Štítek (PDF)
                  </a>{" "}
                  ·{" "}
                  <a
                    href={sledovani(o.zasilka.carovyKod)}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-4"
                  >
                    Sledování
                  </a>
                </p>
              )}
              {!hotovo && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {o.platba.stav !== "zaplaceno" && o.platba.id !== "karta" && (
                    <Akce o={o} akce="zaplaceno" text="Označit jako zaplacené" />
                  )}
                  {podavani && o.doprava.id !== "odber" && !o.zasilka && (
                    <Akce o={o} akce="podat" text="Podat do Zásilkovny" />
                  )}
                  <Akce
                    o={o}
                    akce="odeslano"
                    text={o.doprava.id === "odber" ? "Připraveno k vyzvednutí" : "Odesláno"}
                  />
                  <Akce o={o} akce="zrusit" text="Zrušit" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
