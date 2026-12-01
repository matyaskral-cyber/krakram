import type { Metadata } from "next";
import Navrh from "@/components/obchod/Navrh";
import Stranka, { type Oddil } from "@/components/obchod/Stranka";
import { moznosti } from "@/lib/obchod/server/nastaveni";

export const metadata: Metadata = { title: "Ověření věku" };

// Dokud není zapojená ověřovací služba, prodává se zboží Canapuff jen přes pult.
const JEN_PULT: Oddil[] = [
  {
    nadpis: "Čeho se to týká",
    obsah: [
      "Zboží označeného 18+: řad Herb High, Canapuff, Terpeny a Syringe. Prodej osobám mladším 18 let je u něj zakázán.",
      "Kava a kanna jsou sběratelské předměty a věk se u nich neověřuje.",
    ],
  },
  {
    nadpis: "Jak to probíhá",
    obsah: [
      "Zboží označené 18+ zatím v e-shopu objednat nejde. Ověření věku na dálku teprve zapojujeme, do té doby je k dostání jen na prodejnách.",
    ],
  },
];

export default function OvereniVeku() {
  if (!moznosti().vekOnline)
    return (
      <Stranka
        nadpis="Ověření věku"
        uvod="U zboží označeného 18+ nestačí odkliknout, že vám bylo osmnáct. Věk je potřeba opravdu ověřit."
        oddily={JEN_PULT}
      />
    );
  return (
    <Stranka
      nadpis="Ověření věku"
      uvod="U zboží označeného 18+ nestačí odkliknout, že vám bylo osmnáct. Věk opravdu ověřujeme, a to online přímo v pokladně."
      oddily={[
        {
          nadpis: "Čeho se to týká",
          obsah: [
            "Zboží označeného 18+: řad Herb High, Canapuff, Terpeny a Syringe. Prodej osobám mladším 18 let je u něj zakázán.",
            "Kava a kanna jsou sběratelské předměty a věk se u nich neověřuje.",
          ],
        },
        {
          nadpis: "Jak to probíhá",
          obsah: [
            "Když máte v košíku zboží označené 18+, přibude v pokladně krok Ověření věku. Nikam vás neposíláme, uděláte to přímo tam. Vyberete si jeden ze tří způsobů:",
            [
              "Bankovní identita. Přihlásíte se do své banky stejně jako do internetového bankovnictví. Je to stejná identita, kterou se hlásíte na úřady.",
              "MojeID. Přihlásíte se ověřeným účtem MojeID.",
              "Doklad totožnosti. Nahrajete fotku občanky nebo pasu a služba z ní přečte datum narození.",
            ],
            "Dokud ověření neproběhne, objednávku s tímhle zbožím nejde odeslat.",
          ],
        },
        {
          nadpis: "Co se o vás dozvíme",
          obsah: [
            "Jen ano, nebo ne. Ověření dělá specializovaná služba a nám pošle pouze to, jestli jste plnoletí. Jméno, datum narození, číslo dokladu ani fotku nevidíme a neukládáme.",
            "Výsledek si pamatujeme 180 dní v prohlížeči, ve kterém jste ověření udělali. Při dalším nákupu se už neptáme.",
          ],
        },
      ]}
    >
      <Navrh className="mt-8 max-w-2xl">
        ověření je zatím ukázkové. Ostré se zapne po smlouvě s ověřovací
        službou; do té doby se tyhle texty mohou v detailech změnit.
      </Navrh>
    </Stranka>
  );
}
