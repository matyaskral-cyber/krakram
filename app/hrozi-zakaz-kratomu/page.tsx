import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgeGate from "@/components/AgeGate";

export const metadata: Metadata = {
  title: "Hrozí zákaz kratomu v ČR — KraKrám",
  description:
    "Ministerstvo zdravotnictví navrhlo přeřadit kratom mezi zařazené psychoaktivní látky. Legální prodej by se tím zastavil až na dva roky. Co se děje a jak se můžete slušně ozvat poslancům.",
  alternates: { canonical: "/hrozi-zakaz-kratomu" },
};

// Stav k tomuto dni. Při každé změně situace přepsat datum i texty níže.
const STAV_K = "4. 12. 2026";

const PREDMET = "Moje zkušenost s kratomem a připravovaný zákaz";

// Adresy ověřeny na psp.cz (karty poslanců, 10. volební období).
const adresati = [
  { jmeno: "Andrej Babiš", role: "předseda vlády, poslanec", mail: "babisa@psp.cz" },
  { jmeno: "Adam Vojtěch", role: "ministr zdravotnictví, poslanec", mail: "vojtecha@psp.cz" },
  { jmeno: "Václav Trojan", role: "zpravodaj novely (sněmovní tisk 321)", mail: "trojanv@psp.cz" },
  { jmeno: "Jiří Mašek", role: "člen Výboru pro zdravotnictví", mail: "masekj@psp.cz" },
  { jmeno: "Patrik Nacher", role: "poslanec", mail: "nacherp@psp.cz" },
  { jmeno: "Monika Brzesková", role: "poslankyně", mail: "brzeskovam@psp.cz" },
];

const odstavec = "text-ink-soft leading-relaxed mb-4 text-justify hyphens-auto";
const nadpis = "text-2xl md:text-3xl font-bold text-ink mb-4";
const odrazky = "list-disc pl-6 space-y-2 text-ink-soft text-lg leading-relaxed";
const odkaz = "underline underline-offset-2 text-forest-dark hover:text-forest";

export default function HroziZakazKratomu() {
  return (
    <>
      <AgeGate />
      <Navbar />
      <main className="min-h-screen bg-cream">
        <section className="bg-green-bg-dark pt-32 md:pt-44 pb-12 md:pb-16 px-6 md:px-12">
          <div className="max-w-3xl mx-auto">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-semibold text-ink hover:text-forest-dark underline underline-offset-4 mb-8"
            >
              ← Zpět na hlavní stránku
            </Link>
            <p className="text-sm uppercase tracking-widest font-bold text-ink mb-4">
              Důležité upozornění · stav k {STAV_K}
            </p>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-ink leading-tight mb-6">
              Hrozí zákaz kratomu v České republice
            </h1>
            <p className="text-ink-soft text-lg md:text-xl leading-relaxed">
              Ministerstvo zdravotnictví navrhlo krok, který by legální prodej kratomu
              zastavil až na dva roky. Rozhodnuto zatím není. Tady najdete, co se děje
              a jak se k tomu můžete slušně vyjádřit.
            </p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-6 md:px-12 py-14 md:py-20">
          <section className="mb-14">
            <h2 className={nadpis}>Co se právě děje</h2>
            <p className={odstavec}>
              Kratom je od 12. 11. 2025 zařazen mezi psychomodulační látky. Prodávat ho smí
              jen držitelé povolení Ministerstva zdravotnictví, a to pouze dospělým.
            </p>
            <p className={odstavec}>
              Vláda 29. 9. 2026 předložila Sněmovně novelu zákona o návykových látkách,
              takzvaný lex kratom (sněmovní tisk 321). Novela má pravidla zpřísnit: zvýšit
              věk pro nákup na 21 let, zakázat prodej přes internet a zavést spotřební daň.
              Prvním čtením prošla 1. 12. 2026 a teď ji projednávají výbory.
            </p>
            <p className={odstavec}>
              Podle ČTK navrhl ministr zdravotnictví Adam Vojtěch hned poté jiný postup:
              přeřadit kratom nařízením vlády ze seznamu psychomodulačních látek na seznam
              zařazených psychoaktivních látek. Zákon v takovém případě počítá s odborným
              posuzováním látky po dobu až dvou let a po tu dobu ji nelze legálně prodávat.
              O nařízení vlády Sněmovna nehlasuje.
            </p>
            <p className={odstavec}>
              Ministr k tomu uvedl, že úřad zvažuje více možností dalšího postupu.
              Rozhodnutí tedy zatím nepadlo.
            </p>
          </section>

          <section className="mb-14">
            <h2 className={nadpis}>Co by zákaz znamenal</h2>
            <ul className={odrazky}>
              <li>Konec legálního prodeje kratomu v Česku, podle zákona až na dva roky.</li>
              <li>
                Licencované prodejny, které dnes ověřují věk a podléhají státní kontrole,
                by kratom prodávat nesměly.
              </li>
              <li>
                Odborníci na závislosti, které cituje ČTK, varují před přesunem poptávky
                na černý trh, kde nikdo nehlídá věk kupujících ani kvalitu.
              </li>
              <li>Nejistota pro dospělé, kteří dnes kratom kupují legálně.</li>
            </ul>
            <p className={`${odstavec} mt-6`}>
              Kratom není bez rizika a jeho užívání může vést k závislosti. Ochrana dětí
              a mladistvých je správný cíl. Právě proto dává smysl prodej přísně
              kontrolovat, ne ho přenechat nelegálnímu trhu.
            </p>
          </section>

          <section className="mb-14">
            <h2 className={nadpis}>Jak funguje regulace dnes</h2>
            <ul className={odrazky}>
              <li>Prodávat smí jen držitel povolení Ministerstva zdravotnictví, a to jen ve schválených provozovnách.</li>
              <li>Prodej osobám mladším 18 let je zakázán, prodejce ověřuje věk.</li>
              <li>Každý výrobek nese povinná zdravotní upozornění a informace pro spotřebitele.</li>
              <li>Výrobek se nesmí vydávat za lék, potravinu ani doplněk stravy.</li>
              <li>Dodržování pravidel kontroluje stát.</li>
            </ul>
          </section>

          <section className="mb-14">
            <h2 className={nadpis}>Jak se můžete ozvat</h2>
            <p className={odstavec}>
              Každý občan může svým voleným zástupcům napsat, jakou má zkušenost a co si
              o připravované změně myslí. Krátký osobní e-mail má větší váhu než dlouhý
              elaborát. Můžete v něm odpovědět třeba na tyto otázky:
            </p>
            <ul className={odrazky}>
              <li>Kdo jste a odkud jste?</li>
              <li>Jak dlouho kratom znáte a jakou s ním máte zkušenost?</li>
              <li>Jak vnímáte jeho zdravotní rizika?</li>
              <li>Co by pro vás znamenalo, kdyby se přestal legálně prodávat?</li>
              <li>Jakou regulaci byste považovali za rozumnou a proč?</li>
            </ul>
          </section>

          <section className="mb-14 border-2 border-red-700 rounded-2xl p-6 md:p-8 bg-white">
            <h2 className={nadpis}>Napište e-mail s naší pomocí</h2>
            <p className={odstavec}>
              Připravili jsme stránku, kde si vyberete adresáty z vlády, Výboru pro
              zdravotnictví a poslanců za Jihočeský kraj a Vysočinu, napíšete vlastní
              příběh a e-mail odešlete ze své schránky.
            </p>
            <Link
              href="/vyzva"
              className="inline-flex items-center justify-center bg-red-700 text-white px-7 py-3 rounded-full hover:bg-red-800 transition-colors font-semibold"
            >
              Napsat politikům
            </Link>
          </section>

          <section className="mb-14">
            <h2 className={nadpis}>Komu napsat</h2>
            <ul className="divide-y divide-border border-y border-border">
              {adresati.map((a) => (
                <li key={a.mail} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-6">
                  <div>
                    <p className="font-bold text-ink text-lg leading-snug">{a.jmeno}</p>
                    <p className="text-ink-muted text-sm leading-snug">{a.role}</p>
                  </div>
                  <a
                    href={`mailto:${a.mail}?subject=${encodeURIComponent(PREDMET)}`}
                    className={`${odkaz} font-semibold text-lg`}
                  >
                    {a.mail}
                  </a>
                </li>
              ))}
            </ul>
            <p className={`${odstavec} mt-6`}>
              Napsat můžete i kterémukoli jinému poslanci, třeba ze svého kraje. Seznam
              poslanců s kontakty je na{" "}
              <a href="https://www.psp.cz/sqw/hp.sqw?k=192" target="_blank" rel="noopener noreferrer" className={odkaz}>
                www.psp.cz
              </a>
              .
            </p>
            <p className="text-ink-soft leading-relaxed">
              Doporučený předmět e-mailu: <strong className="text-ink">{PREDMET}</strong>
            </p>
          </section>

          <section className="mb-14 border-2 border-forest rounded-2xl p-6 md:p-8 bg-white">
            <h2 className={nadpis}>Pište slušně</h2>
            <ul className={odrazky}>
              <li>Pište věcně, pravdivě a vlastními slovy.</li>
              <li>Žádné urážky, vulgarity ani výhrůžky. Takový e-mail věci jen uškodí.</li>
              <li>Neposílejte hromadně zkopírované texty. Jeden vlastní e-mail stačí.</li>
              <li>Podepište se celým jménem a uveďte obec.</li>
              <li>O svém zdraví napište jen to, co sami sdílet chcete.</li>
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-xl font-bold text-ink mb-3">Zdroje</h2>
            <ul className="space-y-2 text-ink-soft text-base">
              <li>
                <a href="https://www.psp.cz/sqw/historie.sqw?o=10&T=321" target="_blank" rel="noopener noreferrer" className={odkaz}>
                  Poslanecká sněmovna — sněmovní tisk 321, průběh projednávání
                </a>
              </li>
              <li>
                <a href="https://www.zdravotnickydenik.cz/2026/12/vojtech-kratom-prodej-opozice/" target="_blank" rel="noopener noreferrer" className={odkaz}>
                  Zdravotnický deník / ČTK, 3. 12. 2026 — návrh ministra na přeřazení kratomu
                </a>
              </li>
            </ul>
            <p className="text-ink-muted text-sm mt-6">
              Stránku budeme podle vývoje aktualizovat. Poslední úprava {STAV_K}.
            </p>
          </section>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/" className="inline-flex items-center justify-center bg-forest text-cream px-7 py-3 rounded-full hover:bg-forest-light transition-colors font-semibold">
              ← Zpět na hlavní stránku
            </Link>
            <Link href="/#pobocky" className="inline-flex items-center justify-center border-2 border-forest text-forest-dark px-7 py-3 rounded-full hover:bg-forest/10 transition-colors font-semibold">
              Naše pobočky
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
