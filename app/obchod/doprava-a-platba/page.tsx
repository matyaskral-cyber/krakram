import type { Metadata } from "next";
import Navrh from "@/components/obchod/Navrh";
import Stranka from "@/components/obchod/Stranka";
import { DOPRAVY, PLATBA_NA_PRODEJNE, PLATBY } from "@/lib/obchod/objednavka";
import { moznosti } from "@/lib/obchod/server/nastaveni";
import { DOPRAVA_ZDARMA_OD, kc } from "@/lib/obchod/produkty";

export const metadata: Metadata = { title: "Doprava a platba" };

const cena = (n: number) => (n ? kc(n) : "zdarma");

export default function DopravaAPlatba() {
  const m = moznosti();
  const platby = PLATBY.filter(
    (p) =>
      (p.id !== "karta" || m.karta) &&
      (p.id !== "prevod" || m.prevod) &&
      (p.id !== "prodejna" || PLATBA_NA_PRODEJNE),
  );
  return (
    <Stranka
      nadpis="Doprava a platba"
      uvod="Jak se k vám objednávka dostane a jak ji zaplatit. Zaplacenou objednávku předáme dopravci nejpozději další pracovní den."
      oddily={[
        {
          nadpis: "Doprava",
          obsah: [
            DOPRAVY.filter((d) => d.id !== "vydejna" || m.vydejna !== false).map((d) => `${d.nazev}: ${cena(d.cena)}. ${d.popis}.`),
            `Od ${kc(DOPRAVA_ZDARMA_OD)} je doprava zdarma.`,
            ...(m.vekOnline
              ? []
              : [
                  "Zboží označené 18+ zatím v e-shopu objednat nejde, ověření věku teprve zapojujeme.",
                ]),
          ],
        },
        {
          nadpis: "Platba",
          obsah: [
            platby.map((p) => `${p.nazev}: ${cena(p.cena)}. ${p.popis}.`),
            ...(m.prevod
              ? [
                  "U převodu dostanete QR kód s částkou i variabilním symbolem. Balit začínáme, jakmile platba dorazí.",
                ]
              : []),
            "Platí se předem. Na dobírku neposíláme a platba při vyzvednutí na prodejně není možná.",
          ],
        },
        {
          nadpis: "Balení",
          obsah: [
            "Obyčejná krabice nebo obálka bez loga a bez popisu obsahu. Na štítku je jen vaše adresa a odesílatel.",
          ],
        },
        {
          nadpis: "Kam posíláme",
          obsah: ["Jen po České republice."],
        },
      ]}
    >
      <Navrh className="mt-8 max-w-2xl">
        ceny dopravy a platby jsou pracovní, upřesní se podle smluv s dopravcem
        a bránou.
      </Navrh>
    </Stranka>
  );
}
