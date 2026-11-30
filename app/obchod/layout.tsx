import type { Metadata } from "next";
import AgeGate from "@/components/AgeGate";
import Hlavicka from "@/components/obchod/Hlavicka";
import { KosikProvider } from "@/components/obchod/Kosik";
import Paticka from "@/components/obchod/Paticka";
import PruhNavrhu from "@/components/obchod/PruhNavrhu";
import { Logo } from "@/components/obchod/Hlavicka";
import { ZNACKA } from "@/lib/obchod/znacka";

const POPIS =
  "CBD květy, Canapuff a sběratelské rostliny. Posíláme po Česku, osobní odběr zdarma. Prodej pouze osobám starším 18 let.";

export const metadata: Metadata = {
  title: { default: ZNACKA, template: `%s — ${ZNACKA}` },
  description: POPIS,
  // Kořenový layout patří stránkám prodejen; tady se jeho údaje přepisují,
  // aby se do e-shopu nedostaly.
  keywords: ["CBD květy", "Canapuff", "sběratelské rostliny", "e-shop"],
  icons: { icon: "/obchod/ikona.svg" },
  openGraph: {
    title: ZNACKA,
    description: POPIS,
    siteName: ZNACKA,
    locale: "cs_CZ",
    type: "website",
  },
  // Nástřel — dokud není schválený, ať ho vyhledávače neindexují.
  robots: { index: false, follow: false },
};

export default function ObchodLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="obchod font-sans">
      <KosikProvider>
        <AgeGate logo={<Logo className="mb-8 text-4xl text-forest-dark" />} />
        <PruhNavrhu />
        <Hlavicka />
        <main>{children}</main>
        <Paticka />
      </KosikProvider>
    </div>
  );
}
