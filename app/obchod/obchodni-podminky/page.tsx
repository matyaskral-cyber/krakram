import type { Metadata } from "next";
import Navrh from "@/components/obchod/Navrh";
import Stranka from "@/components/obchod/Stranka";
import {
  ADRESA_VRACENI,
  DOMENA,
  PRODAVAJICI,
  ZNACKA,
  kontaktRadek,
} from "@/lib/obchod/znacka";

export const metadata: Metadata = { title: "Obchodní podmínky" };

export default function ObchodniPodminky() {
  return (
    <Stranka
      nadpis="Obchodní podmínky"
      uvod={`Pravidla nákupu v e-shopu ${ZNACKA} na adrese ${DOMENA}.`}
      oddily={[
        {
          nadpis: "Kdo prodává",
          obsah: [
            `${PRODAVAJICI.jmeno}, IČO ${PRODAVAJICI.ico}, sídlo ${PRODAVAJICI.sidlo}. ${PRODAVAJICI.zapis}. ${PRODAVAJICI.dph}.`,
            kontaktRadek
              ? `Kontakt: ${kontaktRadek}.`
              : "Kontakt doplníme před spuštěním.",
            "Tyto podmínky platí pro smlouvy uzavřené přes e-shop se spotřebiteli. Kupujete-li jako podnikatel, neplatí pro vás ustanovení určená jen spotřebitelům.",
          ],
        },
        {
          nadpis: "Objednávka a smlouva",
          obsah: [
            "Zboží v e-shopu je nabídka. Smlouva vzniká ve chvíli, kdy odešlete objednávku tlačítkem v pokladně a my vám její přijetí potvrdíme e-mailem.",
            "Před odesláním vidíte celou objednávku včetně ceny dopravy a můžete ji opravit. Smlouvu uzavíráme česky a ukládáme ji, na požádání vám ji pošleme.",
            "Když zboží ve skladu není nebo je u ceny zjevná chyba, ozveme se a objednávku můžeme zrušit. Zaplacené peníze v takovém případě vrátíme celé.",
          ],
        },
        {
          nadpis: "Ceny a platba",
          obsah: [
            "Ceny jsou konečné, v českých korunách. Prodávající není plátce DPH. K ceně zboží se přičítá jen doprava, kterou si zvolíte v pokladně.",
            "Zaplatit můžete způsoby uvedenými na stránce Doprava a platba. U převodu čekáme s odesláním, dokud platba nedorazí. Když nedorazí do 5 pracovních dnů, objednávku zrušíme.",
            "Doklad o koupi pošleme e-mailem nebo přiložíme k zásilce.",
          ],
        },
        {
          nadpis: "Dodání",
          obsah: [
            "Posíláme jen po České republice. Zaplacenou objednávku předáme dopravci nejpozději další pracovní den, při osobním odběru napíšeme, až bude nachystaná.",
            "Zásilku si při převzetí prohlédněte. Je-li obal poškozený, sepište to s dopravcem a dejte nám vědět.",
            "Objednávku k osobnímu odběru si vyzvedněte do 7 dní od zprávy, že je nachystaná.",
          ],
        },
        {
          nadpis: "Věk kupujícího",
          obsah: [
            "E-shop je určený osobám starším 18 let. U zboží označeného 18+ (řady Herb High, Canapuff, Terpeny a Syringe) věk ověřujeme online v pokladně.",
            "Když věk ověřit nejde, toto zboží neprodáme a zaplacené peníze vrátíme.",
          ],
        },
        {
          nadpis: "Odstoupení od smlouvy",
          obsah: [
            "Jako spotřebitel můžete od smlouvy odstoupit do 14 dnů od převzetí zboží, bez udání důvodu. Stačí nám to v této lhůtě napsat spolu s číslem objednávky.",
            `Zboží pošlete zpět do 14 dnů od odstoupení na adresu ${ADRESA_VRACENI}. Náklady na vrácení nesete vy. Peníze včetně nejlevnější nabízené dopravy vrátíme do 14 dnů od odstoupení, počkat ale můžeme, až zboží dorazí nebo prokážete jeho odeslání.`,
            "Odstoupit nejde u zboží v uzavřeném obalu, které jste z obalu vyňali a které z hygienických důvodů nelze vrátit. Odpovídáte také za snížení hodnoty zboží, se kterým jste zacházeli jinak, než je potřeba k jeho vyzkoušení.",
          ],
        },
        {
          nadpis: "Vady a reklamace",
          obsah: [
            "Odpovídáme za to, že zboží při převzetí nemá vady. Vadu můžete vytknout do dvou let od převzetí, u zboží s vyznačenou dobou použitelnosti do jejího konce.",
            "Reklamaci pošlete e-mailem s číslem objednávky, popisem vady a fotkou. Její přijetí potvrdíme a vyřídíme ji nejpozději do 30 dnů.",
            "Máte právo na opravu nebo výměnu, a když to není možné, na slevu nebo vrácení peněz. Oprávněné náklady na reklamaci vám nahradíme.",
          ],
        },
        {
          nadpis: "Osobní údaje",
          obsah: [
            "Zpracováváme jen údaje potřebné k vyřízení objednávky: jméno, kontakt, adresu doručení a obsah objednávky. Předáváme je dopravci a poskytovateli plateb, nikomu dalšímu.",
            "Když si založíte účet, ukládáme k němu jméno, e-mail, telefon, heslo v nečitelné podobě, výsledek ověření věku (jen ano a datum) a seznam vašich objednávek. Účet na požádání zrušíme.",
            "Novinky e-mailem posíláme jen těm, kdo si je sami zaškrtli. Souhlas jde kdykoli odvolat v účtu nebo odkazem v každém e-mailu.",
            "Doklady uchováváme po dobu, kterou ukládá zákon. Máte právo na přístup k údajům, opravu, výmaz a podání stížnosti u Úřadu pro ochranu osobních údajů.",
          ],
        },
        {
          nadpis: "Řešení sporů",
          obsah: [
            "Stížnost nám napište, vyřídíme ji do 30 dnů. Spor můžete řešit také mimosoudně u České obchodní inspekce, www.coi.cz. Dozor nad dodržováním předpisů vykonává příslušný živnostenský úřad a Česká obchodní inspekce.",
            "Smlouva se řídí českým právem.",
          ],
        },
      ]}
    >
      <Navrh className="mt-8 max-w-2xl">
        pracovní znění podmínek. Lhůty vyzvednutí a platby, výjimku z odstoupení
        a datum účinnosti je potřeba potvrdit před spuštěním.
      </Navrh>
    </Stranka>
  );
}
