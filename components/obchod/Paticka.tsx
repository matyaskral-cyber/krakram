import Link from "next/link";
import { kategorie } from "@/lib/obchod/produkty";
import { branches } from "@/lib/pobocky";
import { PRODAVAJICI, ZNACKA } from "@/lib/obchod/znacka";
import { Logo } from "./Hlavicka";

export default function Paticka() {
  return (
    <footer className="bg-pine text-cream">
      <div className="mx-auto max-w-[86rem] px-4 pb-10 pt-16 md:px-8 md:pt-24">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo className="text-5xl text-lime" />
            <p className="mt-6 max-w-xs text-base leading-relaxed text-cream/70">
              CBD květy, Canapuff a{"\u00a0"}sběratelské rostliny. Pošleme, nebo
              si objednávku vyzvednete.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-lime">
              Sortiment
            </h3>
            <ul className="mt-4 space-y-2 text-base">
              {kategorie.map((k) => (
                <li key={k.id}>
                  <Link
                    href={`/obchod/sortiment?k=${k.id}`}
                    className="text-cream/80 hover:text-cream"
                  >
                    {k.nazev}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-lime">
              Nákup
            </h3>
            <ul className="mt-4 space-y-2 text-base text-cream/80">
              {[
                ["/obchod/doprava-a-platba", "Doprava a platba"],
                ["/obchod/overeni-veku", "Ověření věku"],
                ["/obchod/vraceni-zbozi", "Vrácení a reklamace"],
                ["/obchod/obchodni-podminky", "Obchodní podmínky"],
              ].map(([kam, co]) => (
                <li key={kam}>
                  <Link href={kam} className="hover:text-cream">
                    {co}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-lime">
              Osobní odběr
            </h3>
            <ul className="mt-4 space-y-2 text-base text-cream/80">
              {branches.map((b) => (
                <li key={b.slug}>{b.city}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-cream/15 pt-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-cream text-base font-extrabold">
              18+
            </span>
            <p className="max-w-xl text-sm leading-relaxed text-cream/70">
              Prodej zboží Canapuff osobám mladším 18 let je zakázán, věk
              ověřujeme v{"\u00a0"}pokladně nebo při osobním odběru.
            </p>
          </div>
          <p className="text-sm text-cream/60">
            {PRODAVAJICI.jmeno} · IČO {PRODAVAJICI.ico}
            <br />
            {PRODAVAJICI.sidlo}
            <br />
            {PRODAVAJICI.zapis} · {PRODAVAJICI.dph}
            <br />© {new Date().getFullYear()} {ZNACKA}
          </p>
        </div>
      </div>
    </footer>
  );
}
