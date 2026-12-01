import type { Metadata } from "next";
import { kc, najdiProdukt } from "@/lib/obchod/produkty";
import { statistiky, type Den } from "@/lib/obchod/server/mereni";
import { prihlasen, spravaZapnuta } from "@/lib/obchod/server/sprava";

export const metadata: Metadata = {
  title: "Návštěvnost",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const cislo = (n: number) => n.toLocaleString("cs-CZ").replace(/ /g, " ");
const procent = (a: number, b: number) =>
  b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString("cs-CZ")} %` : "–";

function secti(dny: Den[]) {
  const s = {
    lide: 0, navstevy: 0, zobrazeni: 0, produkt: 0, kosik: 0, pokladna: 0, objednavky: 0, trzba: 0,
    zdroje: {} as Record<string, number>,
    objZdroje: {} as Record<string, number>,
    kampane: {} as Record<string, number>,
    stranky: {} as Record<string, number>,
  };
  const pricti = (cil: Record<string, number>, z: Record<string, number>) => {
    for (const [k, v] of Object.entries(z)) cil[k] = (cil[k] ?? 0) + v;
  };
  for (const d of dny) {
    s.lide += d.lide; s.navstevy += d.navstevy; s.zobrazeni += d.zobrazeni; s.produkt += d.produkt;
    s.kosik += d.kosik; s.pokladna += d.pokladna; s.objednavky += d.objednavky; s.trzba += d.trzba;
    pricti(s.zdroje, d.zdroje); pricti(s.objZdroje, d.objZdroje);
    pricti(s.kampane, d.kampane); pricti(s.stranky, d.stranky);
  }
  return s;
}

const serad = (m: Record<string, number>) => Object.entries(m).sort((a, b) => b[1] - a[1]);

function nazevStranky(cesta: string) {
  if (cesta === "/obchod") return "Úvod";
  const p = cesta.match(/^\/obchod\/produkt\/([^/]+)/);
  if (p) return najdiProdukt(p[1])?.nazev ?? cesta;
  return cesta.replace(/^\/obchod\/?/, "") || cesta;
}

const bunka = "px-3 py-2 text-right tabular-nums";

function Souhrn({ nazev, s }: { nazev: string; s: ReturnType<typeof secti> }) {
  const radky: [string, string][] = [
    ["Návštěvy", cislo(s.navstevy)],
    ["Lidé (součet dní)", cislo(s.lide)],
    ["Zobrazené stránky", cislo(s.zobrazeni)],
    ["Detail produktu", cislo(s.produkt)],
    ["Do košíku", cislo(s.kosik)],
    ["Pokladna", cislo(s.pokladna)],
    ["Objednávky", cislo(s.objednavky)],
    ["Tržba", kc(s.trzba)],
    ["Konverze", procent(s.objednavky, s.navstevy)],
  ];
  return (
    <section className="rounded-3xl bg-cream-dark p-5 md:p-6">
      <h2 className="text-xl font-extrabold uppercase tracking-tight">{nazev}</h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-base">
        {radky.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="text-right font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Tabulka({ nazev, hlavicka, radky }: { nazev: string; hlavicka: string[]; radky: (string | number)[][] }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-extrabold uppercase tracking-tight">{nazev}</h2>
      {radky.length === 0 ? (
        <p className="mt-3 text-base text-ink-soft">Zatím nic.</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-3xl bg-cream-dark">
          <table className="w-full min-w-[28rem] text-base">
            <thead>
              <tr className="border-b border-ink/10 text-ink-muted">
                {hlavicka.map((h, i) => (
                  <th key={h} className={i ? bunka : "px-3 py-2 text-left"}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {radky.map((r) => (
                <tr key={String(r[0])} className="border-b border-ink/5 last:border-0">
                  {r.map((x, i) => (
                    <td key={i} className={i ? bunka : "px-3 py-2"}>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default async function Navstevnost() {
  const obal = "mx-auto max-w-[70rem] px-4 pb-20 pt-10 md:px-8 md:pt-16";
  if (!spravaZapnuta() || !(await prihlasen()))
    return (
      <div className={obal}>
        <h1 className="text-4xl font-extrabold uppercase tracking-tight">Návštěvnost</h1>
        <p className="mt-4 text-lg text-ink-soft">
          Nejdřív se přihlaste ve <a className="font-bold underline" href="/obchod/sprava">správě objednávek</a>.
        </p>
      </div>
    );

  const dny = await statistiky(30);
  const s30 = secti(dny);
  return (
    <div className={obal}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold uppercase tracking-tight">Návštěvnost</h1>
          <p className="mt-2 text-lg text-ink-soft">
            Bez cookies: návštěvníka poznáme jen v rámci jednoho dne.
          </p>
        </div>
        <a href="/obchod/sprava" className="rounded-full border border-ink/25 px-4 py-2 text-sm font-bold">
          Objednávky
        </a>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Souhrn nazev="Dnes" s={secti(dny.slice(0, 1))} />
        <Souhrn nazev="7 dní" s={secti(dny.slice(0, 7))} />
        <Souhrn nazev="30 dní" s={s30} />
      </div>

      <Tabulka
        nazev="Odkud přišli (30 dní)"
        hlavicka={["Zdroj", "Návštěvy", "Objednávky", "Konverze"]}
        radky={serad(s30.zdroje).map(([z, n]) => [z, cislo(n), cislo(s30.objZdroje[z] ?? 0), procent(s30.objZdroje[z] ?? 0, n)])}
      />
      <Tabulka
        nazev="Kampaně (30 dní)"
        hlavicka={["Zdroj / kampaň", "Návštěvy"]}
        radky={serad(s30.kampane).map(([k, n]) => [k, cislo(n)])}
      />
      <Tabulka
        nazev="Stránky (30 dní)"
        hlavicka={["Stránka", "Zobrazení"]}
        radky={serad(s30.stranky).slice(0, 20).map(([c, n]) => [nazevStranky(c), cislo(n)])}
      />
      <Tabulka
        nazev="Po dnech"
        hlavicka={["Den", "Návštěvy", "Lidé", "Produkty", "Košík", "Pokladna", "Objednávky", "Tržba"]}
        radky={dny.map((d) => [
          d.den.split("-").reverse().slice(0, 2).map(Number).join(". ") + ".",
          cislo(d.navstevy), cislo(d.lide), cislo(d.produkt), cislo(d.kosik),
          cislo(d.pokladna), cislo(d.objednavky), kc(d.trzba),
        ])}
      />
    </div>
  );
}
