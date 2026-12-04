import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgeGate from "@/components/AgeGate";
import Vyzva from "@/components/Vyzva";
import { KONTAKTY_STAV_K } from "@/lib/vyzva";

export const metadata: Metadata = {
  title: "Napište politikům o kratomu — KraKrám",
  description:
    "Hrozí zastavení legálního prodeje kratomu. Vyberte, komu napíšete, doplňte vlastní zkušenost a odešlete e-mail ze své schránky. Slušně a vlastními slovy.",
  alternates: { canonical: "/vyzva" },
};

const odstavec = "text-ink-soft leading-relaxed mb-4 text-justify hyphens-auto";
const nadpis = "text-2xl md:text-3xl font-bold text-ink mb-4";
const odrazky = "list-disc pl-6 space-y-2 text-ink-soft text-lg leading-relaxed";
const odkaz = "underline underline-offset-2 text-forest-dark hover:text-forest";

export default function VyzvaStranka() {
  return (
    <>
      <AgeGate />
      <Navbar />
      <main className="min-h-screen bg-cream">
        <section className="bg-green-bg-dark pt-32 md:pt-44 pb-12 md:pb-16 px-6 md:px-12">
          <div className="max-w-3xl mx-auto">
            <Link
              href="/hrozi-zakaz-kratomu"
              className="inline-flex items-center gap-2 text-base font-semibold text-ink hover:text-forest-dark underline underline-offset-4 mb-8"
            >
              ← Co se kolem kratomu děje
            </Link>
            <p className="text-sm uppercase tracking-widest font-bold text-ink mb-4">
              Hrozí zákaz kratomu · kontakty k {KONTAKTY_STAV_K}
            </p>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-ink leading-tight mb-6">
              Napište politikům, co pro vás kratom znamená
            </h1>
            <p className="text-ink-soft text-lg md:text-xl leading-relaxed">
              Vyberete adresáty, napíšete vlastní příběh a e-mail odešlete ze své
              schránky. Zabere to pár minut.
            </p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-6 md:px-12 py-14 md:py-20">
          <section className="mb-14">
            <h2 className={nadpis}>Proč psát právě teď</h2>
            <p className={odstavec}>
              Podle ČTK navrhl ministr zdravotnictví přeřadit kratom nařízením vlády mezi
              zařazené psychoaktivní látky. Legální prodej by se tím zastavil až na dva
              roky. Rozhodnuto zatím není a ministerstvo uvádí, že zvažuje více možností.
              Podrobnosti a zdroje najdete na stránce{" "}
              <Link href="/hrozi-zakaz-kratomu" className={odkaz}>
                Hrozí zákaz kratomu
              </Link>
              .
            </p>
            <p className={odstavec}>
              Zkušenost konkrétního člověka, napsaná slušně a pod vlastním jménem, má
              jinou váhu než hromadně rozeslaný text. Proto tu není hotový vzor k odeslání.
              Odpovíte vlastními slovy na dvě otázky, z odpovědí složíme návrh e-mailu a
              ten si ještě upravíte podle sebe.
            </p>
          </section>

          <section className="mb-14 border-2 border-forest rounded-2xl p-6 md:p-8 bg-white">
            <h2 className={nadpis}>Pište slušně</h2>
            <ul className={odrazky}>
              <li>Pište věcně, pravdivě a vlastními slovy. Krátký e-mail se přečte spíš.</li>
              <li>Žádné urážky, vulgarity ani výhrůžky. Takový e-mail věci jen uškodí.</li>
              <li>Každému adresátovi pošlete jeden e-mail. Opakované zprávy nepomáhají.</li>
              <li>Podepište se celým jménem a uveďte obec.</li>
              <li>O svém zdraví napište jen to, co sami sdílet chcete.</li>
            </ul>
          </section>

          <Vyzva />

          <section className="mb-12">
            <h2 className="text-xl font-bold text-ink mb-3">Vaše údaje</h2>
            <p className={odstavec}>
              Co na této stránce napíšete, zůstává ve vašem prohlížeči. Text e-mailu, vaše
              jméno ani vybrané adresáty nevidíme a nikam je neukládáme. E-mail odchází
              z vaší vlastní schránky přímo adresátům a jen tehdy, když ho sami odešlete.
            </p>
            <p className={odstavec}>
              Počítáme jen anonymně, kolikrát bylo stisknuto tlačítko „Otevřít v mém
              e-mailu“ a ke které skupině adresátů (vláda, výbor, kraj). Slouží to jako
              souhrnné číslo, bez cookies a bez vazby na konkrétního člověka.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-xl font-bold text-ink mb-3">Kdo za stránkou stojí</h2>
            <p className={odstavec}>
              Stránku provozuje KSH Partners s.r.o., IČO 23990368, provozovatel prodejen
              KraKrám a držitel povolení Ministerstva zdravotnictví k prodeji
              psychomodulačních látek. Na zachování legálního prodeje máme obchodní zájem
              a říkáme to otevřeně. Co do e-mailu napíšete, je jen na vás.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-xl font-bold text-ink mb-3">Odkud jsou kontakty</h2>
            <p className={odstavec}>
              Kontakty jsou veřejné a převzaté z oficiálních webů, stav k {KONTAKTY_STAV_K}.
            </p>
            <ul className="space-y-2 text-ink-soft text-base">
              <li>
                <a href="https://www.psp.cz/sqw/hp.sqw?k=3201" target="_blank" rel="noopener noreferrer" className={odkaz}>
                  Poslanecká sněmovna — Výbor pro zdravotnictví, členové
                </a>
              </li>
              <li>
                <a href="https://www.psp.cz/sqw/organy2.sqw?kr=1" target="_blank" rel="noopener noreferrer" className={odkaz}>
                  Poslanecká sněmovna — poslanci podle volebních krajů
                </a>
              </li>
              <li>
                <a href="https://msp.gov.cz/web/msp/kontakty" target="_blank" rel="noopener noreferrer" className={odkaz}>
                  Ministerstvo spravedlnosti — kontakty
                </a>
              </li>
              <li>
                <a href="https://mzd.gov.cz/kontakty/" target="_blank" rel="noopener noreferrer" className={odkaz}>
                  Ministerstvo zdravotnictví — kontakty
                </a>
              </li>
              <li>
                <a href="https://vlada.gov.cz/cz/urad-vlady/elektronicka-podatelna/elektronicka-podatelna-16034/" target="_blank" rel="noopener noreferrer" className={odkaz}>
                  Úřad vlády — elektronická podatelna
                </a>
              </li>
            </ul>
            <p className="text-ink-muted text-sm mt-6">
              Poslance z jiných krajů najdete na{" "}
              <a href="https://www.psp.cz/sqw/hp.sqw?k=192" target="_blank" rel="noopener noreferrer" className={odkaz}>
                www.psp.cz
              </a>
              .
            </p>
          </section>

          <div className="flex flex-col sm:flex-row gap-3 pb-16">
            <Link href="/hrozi-zakaz-kratomu" className="inline-flex items-center justify-center bg-forest text-cream px-7 py-3 rounded-full hover:bg-forest-light transition-colors font-semibold">
              ← Co se kolem kratomu děje
            </Link>
            <Link href="/" className="inline-flex items-center justify-center border-2 border-forest text-forest-dark px-7 py-3 rounded-full hover:bg-forest/10 transition-colors font-semibold">
              Hlavní stránka
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
