"use client";

import Link from "next/link";
import { nabidka } from "@/lib/obchod/produkty";
import { ZNACKA } from "@/lib/obchod/znacka";
import { useKosik } from "./Kosik";

// Slovní značka. Zatím jen písmem, kreslené logo se doplní sem.
// Logo ve stylu loga KraKrám (zdroj a skript: složka logo/). Kreslí se barvou
// textu přes masku, takže stačí třída text-…; velikost se řídí velikostí písma.
// `dvaRadky` = „Herb“ nad „Krám“ (brána s věkem, patička), jinak jeden řádek.
const LOGA = {
  radek: { soubor: "/obchod/logo-radek.svg", pomer: 2652.8 / 669, vyska: "1.5em" },
  dvaRadky: { soubor: "/obchod/logo-dva-radky.svg", pomer: 1301.1 / 1363.1, vyska: "4.2em" },
};

export function Logo({
  className = "",
  dvaRadky,
}: {
  className?: string;
  dvaRadky?: boolean;
}) {
  const l = dvaRadky ? LOGA.dvaRadky : LOGA.radek;
  const maska = `url(${l.soubor}) center / contain no-repeat`;
  return (
    <span
      role="img"
      aria-label={ZNACKA}
      className={`block bg-current ${className}`}
      style={{
        height: l.vyska,
        aspectRatio: String(l.pomer),
        mask: maska,
        WebkitMask: maska,
      }}
    />
  );
}

const PAS = [
  "Platba převodem přes QR kód",
  "Osobní odběr zdarma",
  "Doprava zdarma od 1 500 Kč",
  "Diskrétní balení",
  "Skladem v Česku",
];

export function Pas({ tmavy }: { tmavy?: boolean }) {
  const rada = [...PAS, ...PAS, ...PAS, ...PAS];
  return (
    <div
      className={`overflow-hidden py-3 text-sm font-bold uppercase tracking-widest ${
        tmavy ? "bg-pine text-lime" : "bg-lime text-pine"
      }`}
    >
      <div className="flex w-max animate-pas motion-reduce:animate-none">
        {rada.map((t, i) => (
          <span key={i} className="flex items-center whitespace-nowrap">
            <span className="px-6">{t}</span>
            <span aria-hidden>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Hlavicka() {
  const { pocet, otevri } = useKosik();
  return (
    <header className="sticky top-0 z-50 border-b border-ink/5 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-[86rem] items-center gap-3 px-4 sm:gap-6 md:px-8">
        <Link
          href="/obchod"
          className="flex items-center gap-3 text-forest-dark"
          aria-label={`${ZNACKA} – e-shop`}
        >
          <Logo className="text-2xl sm:text-3xl" />
          <span className="hidden whitespace-nowrap rounded-full bg-pine px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-widest text-lime sm:block xl:hidden 2xl:block">
            e-shop
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex">
          <Link
            href="/obchod/sortiment"
            className="whitespace-nowrap rounded-full px-2.5 py-2 text-[0.95rem] font-semibold text-ink hover:bg-ink/5 xl:px-4 xl:text-base"
          >
            Vše
          </Link>
          {nabidka.map((x) =>
            x.typ === "kategorie" ? (
              <Link
                key={x.kategorie.id}
                href={`/obchod/sortiment?k=${x.kategorie.id}`}
                className="whitespace-nowrap rounded-full px-2.5 py-2 text-[0.95rem] font-semibold text-ink hover:bg-ink/5 xl:px-4 xl:text-base"
              >
                {x.kategorie.kratce}
              </Link>
            ) : (
              // Skupina: klik vede na všechno ze skupiny, po najetí myší nebo
              // při ovládání klávesnicí se rozbalí podkategorie.
              <div key={x.id} className="group relative">
                <Link
                  href={`/obchod/sortiment?s=${x.id}`}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[0.95rem] font-semibold text-ink hover:bg-ink/5 xl:px-4 xl:text-base group-focus-within:bg-ink/5 group-hover:bg-ink/5"
                  aria-haspopup="true"
                >
                  {x.nazev}
                  <svg viewBox="0 0 10 6" className="h-1.5 w-2.5" aria-hidden>
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <div className="invisible absolute left-0 top-full z-50 min-w-48 pt-2 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="rounded-2xl bg-white p-2 shadow-[0_20px_50px_-20px_rgba(31,74,70,0.45)] ring-1 ring-ink/10">
                    <Link
                      href={`/obchod/sortiment?s=${x.id}`}
                      className="block rounded-xl px-4 py-2.5 text-base font-bold text-ink hover:bg-ink/5"
                    >
                      Vše od {x.nazev}u
                    </Link>
                    {x.deti.map((k) => (
                      <Link
                        key={k.id}
                        href={`/obchod/sortiment?k=${k.id}`}
                        className="block rounded-xl px-4 py-2.5 text-base font-semibold text-ink hover:bg-ink/5"
                      >
                        {k.kratce}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <Link
            href="/obchod/ucet"
            aria-label="Můj účet"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-ink/5"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
          </Link>
          <button
            type="button"
            onClick={otevri}
            className="flex items-center gap-2 rounded-full bg-pine py-2.5 pl-4 pr-2.5 text-base font-bold text-cream transition-colors hover:bg-forest-dark sm:pl-5 sm:pr-3"
            aria-label="Košík"
          >
            <span className="hidden min-[400px]:inline">Košík</span>
            <span className="grid h-7 min-w-7 place-items-center rounded-full bg-lime px-1.5 text-sm font-extrabold tabular-nums text-pine">
              {pocet}
            </span>
          </button>
        </div>
      </div>

      <nav className="flex gap-2 overflow-x-auto px-4 pb-3 xl:hidden [scrollbar-width:none]">
        <Link
          href="/obchod/sortiment"
          className="shrink-0 rounded-full bg-ink/5 px-4 py-1.5 text-sm font-semibold"
        >
          Vše
        </Link>
        {nabidka.map((x) => (
          <Link
            key={x.typ === "kategorie" ? x.kategorie.id : x.id}
            href={
              x.typ === "kategorie"
                ? `/obchod/sortiment?k=${x.kategorie.id}`
                : `/obchod/sortiment?s=${x.id}`
            }
            className="shrink-0 rounded-full bg-ink/5 px-4 py-1.5 text-sm font-semibold"
          >
            {x.typ === "kategorie" ? x.kategorie.kratce : x.nazev}
          </Link>
        ))}
      </nav>
    </header>
  );
}
