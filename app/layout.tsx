import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import PobockyBanner from "@/components/PobockyBanner";

// Písmo Outfit je přibalené v projektu (variabilní, řezy 100–900), aby
// sestavení nezáviselo na stahování z Google Fonts.
const outfit = localFont({
  src: "./pismo/Outfit.ttf",
  variable: "--font-outfit",
  weight: "100 900",
  display: "swap",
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
        <PobockyBanner />
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
