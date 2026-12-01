import type { Metadata } from "next";
import AgeGate from "@/components/AgeGate";
import Hlavicka from "@/components/obchod/Hlavicka";
import { KosikProvider } from "@/components/obchod/Kosik";
import Mereni from "@/components/obchod/Mereni";
import Paticka from "@/components/obchod/Paticka";
import PruhNavrhu from "@/components/obchod/PruhNavrhu";
import { Logo } from "@/components/obchod/Hlavicka";
import { RezimProvider } from "@/components/obchod/Rezim";
import { nastaveni } from "@/lib/obchod/server/nastaveni";
import { DOMENA, ZNACKA } from "@/lib/obchod/znacka";

const POPIS =
  "Herb High, Canapuff, Syringe a sběratelské rostliny. Posíláme po Česku, osobní odběr zdarma. Prodej pouze osobám starším 18 let.";

export const metadata: Metadata = {
  title: { default: ZNACKA, template: `%s — ${ZNACKA}` },
  description: POPIS,
  // Kořenový layout patří stránkám prodejen; tady se jeho údaje přepisují,
  // aby se do e-shopu nedostaly.
  keywords: ["Herb High", "Canapuff", "kava kava", "kanna", "e-shop"],
  icons: { icon: "/obchod/ikona.svg" },
  openGraph: {
    title: ZNACKA,
    description: POPIS,
    siteName: ZNACKA,
    locale: "cs_CZ",
    type: "website",
  },
  // Vyhledávače až na pokyn (OBCHOD_INDEXOVAT=1).
  robots: nastaveni.indexovat
    ? { index: true, follow: true }
    : { index: false, follow: false },
  alternates: nastaveni.indexovat ? { canonical: `https://${DOMENA}/obchod` } : undefined,
};

export default function ObchodLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="obchod font-sans">
      <RezimProvider ostry={nastaveni.ostry}>
      <KosikProvider>
        <AgeGate logo={<Logo dvaRadky className="mx-auto mb-8 text-4xl text-forest-dark" />} />
        {!nastaveni.ostry && <PruhNavrhu />}
        <Hlavicka />
        <main>{children}</main>
        <Paticka />
        <Mereni />
      </KosikProvider>
      </RezimProvider>
    </div>
  );
}
