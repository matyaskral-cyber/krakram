import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Karticka from "@/components/obchod/Karticka";
import UcetVek from "@/components/obchod/UcetVek";
import { kc } from "@/lib/obchod/produkty";
import {
  HESLO_MIN,
  objednavkyUctu,
  prihlasenyUcet,
  SLEVA_ZA_REGISTRACI,
  slevaVolna,
  stavKarty,
  uctyZapnute,
} from "@/lib/obchod/server/ucty";
import { klicObjednavky, nactiZDatabaze } from "@/lib/obchod/server/uloziste";
import { VYCHOZI_KARTA } from "@/lib/obchod/vernost";
import { ZNACKA } from "@/lib/obchod/znacka";

export const metadata: Metadata = { title: "Můj účet", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const pole =
  "w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3.5 text-base outline-none transition-colors placeholder:text-ink-muted/60 focus:border-pine focus:bg-white";
const tlacitko =
  "rounded-full bg-pine px-7 py-3.5 text-base font-bold text-cream transition-colors hover:bg-forest-dark";
const kartaTrida = "rounded-[2rem] bg-cream-dark p-6 md:p-8";

const CHYBY: Record<string, string> = {
  limit: "Moc pokusů za sebou. Zkuste to prosím za hodinu.",
  udaje: "Doplňte prosím jméno, příjmení a platný e-mail.",
  "heslo-kratke": `Heslo musí mít aspoň ${HESLO_MIN} znaků.`,
  souhlas: "Bez souhlasu s podmínkami účet založit nejde.",
  prihlaseni: "E-mail nebo heslo nesedí.",
  nepotvrzeno: "Účet ještě není potvrzený. Klikněte na odkaz v e-mailu, který jsme vám poslali, nebo se zaregistrujte znovu a pošleme nový.",
  odkaz: "Odkaz už neplatí. Požádejte prosím o nový.",
};
const ZPRAVY: Record<string, string> = {
  registrace: "Poslali jsme vám e-mail s odkazem. Kliknutím na něj účet potvrdíte.",
  potvrzeno: "Účet je potvrzený a jste přihlášeni.",
  heslo: "Heslo je změněné a jste přihlášeni.",
  ulozeno: "Uloženo.",
  karta: "Vzhled kartičky je uložený.",
  "novinky-odhlaseny": "Novinky už vám posílat nebudeme.",
};

const den = (iso: string) =>
  new Date(iso).toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague", day: "numeric", month: "numeric", year: "numeric" });

function Hlaska({ chyba, ok }: { chyba?: string; ok?: string }) {
  if (chyba && CHYBY[chyba])
    return (
      <p role="alert" className="mt-6 rounded-2xl bg-[#F4C7B8] px-4 py-3 !text-base font-semibold !leading-snug text-[#5A1A0A]">
        {CHYBY[chyba]}
      </p>
    );
  if (ok && ZPRAVY[ok])
    return (
      <p role="status" className="mt-6 rounded-2xl bg-lime px-4 py-3 !text-base font-semibold !leading-snug text-pine">
        {ZPRAVY[ok]}
      </p>
    );
  return null;
}

export default async function Ucet({
  searchParams,
}: {
  searchParams: Promise<{ chyba?: string; ok?: string; dal?: string }>;
}) {
  if (!uctyZapnute()) notFound();
  const { chyba, ok, dal } = await searchParams;
  const u = await prihlasenyUcet();
  const obal = "mx-auto max-w-[70rem] px-4 pb-20 pt-10 md:px-8 md:pb-28 md:pt-16";

  if (!u)
    return (
      <div className={obal}>
        <h1 className="text-5xl font-extrabold uppercase leading-[1.05] tracking-tight md:text-7xl">Můj účet</h1>
        <p className="vyrovnat mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
          S účtem si věk ověříte jen jednou a platí na každém zařízení. Na první nákup dostanete slevu{" "}
          {SLEVA_ZA_REGISTRACI} % ze zboží a objednávky najdete na jednom místě.
        </p>
        <Hlaska chyba={chyba} ok={ok} />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <section className={kartaTrida}>
            <h2 className="text-2xl font-extrabold uppercase tracking-tight">Přihlášení</h2>
            <form action="/api/obchod/ucet" method="post" className="mt-5 grid gap-3">
              <input type="hidden" name="akce" value="prihlaseni" />
              {dal && <input type="hidden" name="dal" value={dal} />}
              <input className={pole} type="email" name="email" placeholder="E-mail" autoComplete="email" required maxLength={80} />
              <input className={pole} type="password" name="heslo" placeholder="Heslo" autoComplete="current-password" required maxLength={200} />
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <button className={tlacitko}>Přihlásit se</button>
                <Link href="/obchod/ucet/heslo" className="text-base font-bold underline underline-offset-4">
                  Zapomněl jsem heslo
                </Link>
              </div>
            </form>
          </section>

          <section id="registrace" className={`${kartaTrida} scroll-mt-28`}>
            <h2 className="text-2xl font-extrabold uppercase tracking-tight">Nový účet</h2>
            <form action="/api/obchod/ucet" method="post" className="mt-5 grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="akce" value="registrace" />
              <input className={pole} name="jmeno" placeholder="Jméno" autoComplete="given-name" required maxLength={40} />
              <input className={pole} name="prijmeni" placeholder="Příjmení" autoComplete="family-name" required maxLength={40} />
              <input className={`${pole} sm:col-span-2`} type="email" name="email" placeholder="E-mail" autoComplete="email" required maxLength={80} />
              <input
                className={`${pole} sm:col-span-2`}
                type="password"
                name="heslo"
                placeholder={`Heslo, aspoň ${HESLO_MIN} znaků`}
                autoComplete="new-password"
                required
                minLength={HESLO_MIN}
                maxLength={200}
              />
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-ink-soft sm:col-span-2">
                <input type="checkbox" name="souhlas" value="ano" required className="mt-0.5 h-5 w-5 shrink-0 accent-[#1F4A46]" />
                <span>
                  Je mi 18 nebo víc a souhlasím s{" "}
                  <Link href="/obchod/obchodni-podminky" target="_blank" className="font-bold text-ink underline underline-offset-2">
                    obchodními podmínkami
                  </Link>
                  .
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-ink-soft sm:col-span-2">
                <input type="checkbox" name="novinky" value="ano" className="mt-0.5 h-5 w-5 shrink-0 accent-[#1F4A46]" />
                <span>Chci dostávat novinky z e-shopu e-mailem. Odhlásit se dá kdykoli jedním kliknutím.</span>
              </label>
              <div className="mt-2 sm:col-span-2">
                <button className={tlacitko}>Založit účet</button>
              </div>
            </form>
          </section>
        </div>
      </div>
    );

  const [sleva, cisla, karta] = await Promise.all([slevaVolna(u), objednavkyUctu(u.id), stavKarty(u.id)]);
  const objednavky = (await Promise.all(cisla.map((c) => nactiZDatabaze(c)))).flatMap((o) => (o ? [o] : []));

  return (
    <div className={obal}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl font-extrabold uppercase leading-[1.05] tracking-tight md:text-7xl">
          Dobrý den, {u.jmeno}
        </h1>
        <form action="/api/obchod/ucet" method="post">
          <input type="hidden" name="akce" value="odhlasit" />
          <button className="rounded-full border border-ink/25 px-5 py-3 text-base font-bold transition-colors hover:bg-pine hover:text-cream">
            Odhlásit se
          </button>
        </form>
      </div>
      <p className="mt-3 text-lg text-ink-soft">{u.email}</p>
      <Hlaska chyba={chyba} ok={ok} />

      {sleva && (
        <p className="mt-6 rounded-[2rem] bg-pine px-6 py-5 !text-lg font-bold !leading-snug text-cream">
          Na první nákup máte slevu {SLEVA_ZA_REGISTRACI} % ze zboží. Odečte se sama v pokladně.{" "}
          <Link href="/obchod/sortiment" className="text-lime underline underline-offset-4">
            Do sortimentu
          </Link>
        </p>
      )}

      <section id="karticka" className="mt-8 scroll-mt-28 rounded-[2rem] bg-cream-dark p-6 md:p-8">
        <h2 className="text-2xl font-extrabold uppercase tracking-tight">Moje kartička</h2>
        <div className="mt-5">
          <Karticka
            vychozi={u.karta ?? VYCHOZI_KARTA}
            jmeno={`${u.jmeno} ${u.prijmeni}`}
            body={karta.body}
            kredit={karta.kredit}
            ziskano={karta.samolepky}
          />
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className={kartaTrida}>
          <h2 className="text-2xl font-extrabold uppercase tracking-tight">Ověření věku</h2>
          <p className="mt-2 !text-base !leading-snug text-ink-soft">
            Potřebujete ho jen ke zboží označenému 18+. Když si ho uděláte teď, v pokladně už se nezdržíte.
          </p>
          <div className="mt-4">
            <UcetVek />
          </div>
        </section>

        <section className={kartaTrida}>
          <h2 className="text-2xl font-extrabold uppercase tracking-tight">Moje údaje</h2>
          <form action="/api/obchod/ucet" method="post" className="mt-5 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="akce" value="nastaveni" />
            <input className={pole} name="jmeno" defaultValue={u.jmeno} placeholder="Jméno" autoComplete="given-name" required maxLength={40} />
            <input className={pole} name="prijmeni" defaultValue={u.prijmeni} placeholder="Příjmení" autoComplete="family-name" required maxLength={40} />
            <input className={`${pole} sm:col-span-2`} type="tel" name="telefon" defaultValue={u.telefon ?? ""} placeholder="Telefon (předvyplní se v pokladně)" autoComplete="tel" maxLength={20} />
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-ink-soft sm:col-span-2">
              <input type="checkbox" name="novinky" value="ano" defaultChecked={u.novinky} className="mt-0.5 h-5 w-5 shrink-0 accent-[#1F4A46]" />
              <span>Chci dostávat novinky z e-shopu {ZNACKA} e-mailem.</span>
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-4 sm:col-span-2">
              <button className={tlacitko}>Uložit</button>
              <Link href="/obchod/ucet/heslo" className="text-base font-bold underline underline-offset-4">
                Změnit heslo
              </Link>
            </div>
          </form>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-2xl font-extrabold uppercase tracking-tight">Moje objednávky</h2>
        {objednavky.length === 0 ? (
          <p className="mt-3 text-lg text-ink-soft">Zatím žádná.</p>
        ) : (
          <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
            {objednavky.map((o) => (
              <li key={o.cislo}>
                <Link
                  href={`/obchod/objednavka/${o.cislo}?k=${klicObjednavky(o.cislo)}`}
                  className="flex flex-wrap items-center gap-x-6 gap-y-1 py-4 text-base hover:bg-ink/5"
                >
                  <span className="font-extrabold tabular-nums">{o.cislo}</span>
                  <span className="text-ink-muted">{den(o.vytvoreno)}</span>
                  <span className="text-ink-soft">
                    {o.vyrizeni?.stav === "zruseno"
                      ? "Zrušeno"
                      : o.vyrizeni?.stav === "odeslano"
                        ? o.doprava.id === "odber"
                          ? "Připraveno k vyzvednutí"
                          : "Odesláno"
                        : o.platba.stav === "zaplaceno"
                          ? "Zaplaceno, chystáme"
                          : "Čeká na platbu"}
                  </span>
                  <span className="ml-auto font-extrabold tabular-nums">{kc(o.ceny.celkem)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
