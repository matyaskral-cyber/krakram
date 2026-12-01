import type { Metadata } from "next";
import Link from "next/link";
import { cz } from "@/lib/obchod/typo";
import Karta from "@/components/obchod/Karta";
import {
  cenaOd,
  nabidka,
  najdiKategorii,
  produkty,
  SKUPINY,
  type SkupinaId,
} from "@/lib/obchod/produkty";

export const metadata: Metadata = { title: "Sortiment" };

const RAZENI = [
  { id: "", nazev: "Doporučené" },
  { id: "levne", nazev: "Od nejlevnějšího" },
  { id: "drahe", nazev: "Od nejdražšího" },
];

export default async function Sortiment({
  searchParams,
}: {
  searchParams: Promise<{ k?: string; s?: string; r?: string }>;
}) {
  const { k, s, r } = await searchParams;
  const vybrana = k ? najdiKategorii(k) : undefined;
  // Skupina (např. Canapuff): buď vybraná celá (?s=), nebo ta, do které
  // patří vybraná kategorie. Pod hlavní řadou se pak ukážou její podkategorie.
  const skupinaId: SkupinaId | undefined =
    vybrana?.skupina ?? (s && s in SKUPINY ? (s as SkupinaId) : undefined);
  const skupina = nabidka.find((x) => x.typ === "skupina" && x.id === skupinaId);
  const deti = skupina?.typ === "skupina" ? skupina.deti : [];
  const vKategorii = (id: string) =>
    vybrana ? id === vybrana.id : deti.length ? deti.some((d) => d.id === id) : true;
  const seznam = produkty.filter((p) => vKategorii(p.kategorie));
  if (r === "levne") seznam.sort((a, b) => cenaOd(a) - cenaOd(b));
  if (r === "drahe") seznam.sort((a, b) => cenaOd(b) - cenaOd(a));

  const odkaz = (kat?: string, raz?: string, sk?: string) => {
    const q = new URLSearchParams();
    if (kat) q.set("k", kat);
    else if (sk) q.set("s", sk);
    if (raz) q.set("r", raz);
    const s = q.toString();
    return `/obchod/sortiment${s ? `?${s}` : ""}`;
  };

  const stitek = (aktivni: boolean) =>
    `shrink-0 rounded-full px-5 py-2.5 text-base font-bold transition-colors ${
      aktivni ? "bg-pine text-cream" : "bg-ink/5 text-ink hover:bg-ink/10"
    }`;

  return (
    <div className="mx-auto max-w-[86rem] px-4 pb-20 pt-10 md:px-8 md:pb-28 md:pt-16">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-forest">
        <Link href="/obchod" className="hover:underline">
          E-shop
        </Link>{" "}
        / Sortiment
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h1 className="text-5xl font-extrabold uppercase leading-[1.05] tracking-tight md:text-8xl">
          {vybrana ? vybrana.nazev : skupinaId ? SKUPINY[skupinaId].nazev : "Celý sortiment"}
        </h1>
        <p className="vyrovnat max-w-sm pb-2 text-lg leading-snug text-ink-soft">
          {cz(
            vybrana
              ? vybrana.popis
              : skupinaId
                ? SKUPINY[skupinaId].popis
                : "Všechno, co máme skladem a můžeme vám poslat.",
          )}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-ink/10 py-4">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          <Link href={odkaz(undefined, r)} className={stitek(!vybrana && !skupinaId)}>
            Vše{" "}
            <span className="font-medium opacity-60">{produkty.length}</span>
          </Link>
          {nabidka.map((x) =>
            x.typ === "kategorie" ? (
              <Link
                key={x.kategorie.id}
                href={odkaz(x.kategorie.id, r)}
                className={stitek(vybrana?.id === x.kategorie.id)}
              >
                {x.kategorie.kratce}{" "}
                <span className="font-medium opacity-60">
                  {produkty.filter((p) => p.kategorie === x.kategorie.id).length}
                </span>
              </Link>
            ) : (
              <Link
                key={x.id}
                href={odkaz(undefined, r, x.id)}
                className={stitek(skupinaId === x.id)}
              >
                {x.nazev}{" "}
                <span className="font-medium opacity-60">
                  {produkty.filter((p) => x.deti.some((d) => d.id === p.kategorie)).length}
                </span>
              </Link>
            ),
          )}
        </div>
        <div className="-mx-4 flex max-w-[100vw] items-center gap-1 overflow-x-auto whitespace-nowrap px-4 text-sm [scrollbar-width:none] md:mx-0 md:px-0">
          <span className="mr-1 text-ink-muted">Řadit:</span>
          {RAZENI.map((x) => (
            <Link
              key={x.id}
              href={odkaz(vybrana?.id, x.id, skupinaId)}
              className={`rounded-full px-2.5 py-1.5 font-semibold sm:px-3 ${
                (r ?? "") === x.id
                  ? "bg-lime text-pine"
                  : "text-ink-soft hover:bg-ink/5"
              }`}
            >
              {x.nazev}
            </Link>
          ))}
        </div>
      </div>

      {deti.length > 0 && (
        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          <Link
            href={odkaz(undefined, r, skupinaId)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold ${
              !vybrana ? "border-pine bg-pine text-cream" : "border-ink/15 hover:border-ink/40"
            }`}
          >
            Vše
          </Link>
          {deti.map((d) => (
            <Link
              key={d.id}
              href={odkaz(d.id, r)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold ${
                vybrana?.id === d.id
                  ? "border-pine bg-pine text-cream"
                  : "border-ink/15 hover:border-ink/40"
              }`}
            >
              {d.kratce}{" "}
              <span className="font-medium opacity-60">
                {produkty.filter((p) => p.kategorie === d.id).length}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
        {seznam.map((p, i) => (
          <Karta key={p.slug} produkt={p} priorita={i < 4} />
        ))}
      </div>
    </div>
  );
}
