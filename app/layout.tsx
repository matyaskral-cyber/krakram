import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import SvatecniPruh from "@/components/SvatecniPruh";
import { Analytics } from "@vercel/analytics/next";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "KraKrám — Psychomodulační látky",
  description:
    "KraKrám je specializovaná prodejna psychomodulačních látek dle vyhl. č. 448/2025 Sb. Prodej výhradně osobám starším 18 let na kamenných pobočkách.",
  keywords: ["kratom", "psychomodulační látky", "krakram", "kratom pobočky"],
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "KraKrám — Psychomodulační látky",
    description: "Specializovaná prodejna psychomodulačních látek. Prodej výhradně osobám starším 18 let.",
    locale: "cs_CZ",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" className="scroll-smooth">
      <body className={`${outfit.variable} antialiased`}>
        {/* Horní pruhy. Hlavička (Navbar) se řadí pod ně podle jejich výšky. */}
        <div id="horni-pruhy">
          {/* Upozornění — hrozí zákaz kratomu */}
          <a
            href="/hrozi-zakaz-kratomu"
            className="block bg-red-700 hover:bg-red-800 transition-colors text-white text-center text-sm font-semibold py-2.5 px-4"
          >
            ⚠ Hrozí zákaz kratomu v České republice.{" "}
            <span className="underline underline-offset-2">Zjistit více a jak pomoci</span>
          </a>
          {/* Vánoční otevírací doba (do 1. 1. 2027, pak sám zmizí) */}
          <SvatecniPruh />
          {/* Nové pobočky */}
          <div className="bg-forest text-cream text-center text-sm font-semibold py-2.5 px-4">
            🎉 Brzy otevíráme novou pobočku v&nbsp;Pardubicích!&nbsp;
            <a href="/#pobocky" className="underline underline-offset-2 opacity-80 hover:opacity-100">
              Najít pobočku
            </a>
          </div>
        </div>
        {children}
        <CookieConsent />
        {/* Návštěvnost přes Vercel Web Analytics: bez cookies, jen souhrnné počty. */}
        <Analytics />
      </body>
    </html>
  );
}
