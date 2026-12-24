import Image from "next/image";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <>
      {/* Povinné zdravotní varování dle vyhl. 448/2025 Sb. §12 */}
      <div className="bg-ink px-6 py-10">
        <div className="max-w-6xl mx-auto">
          {/* Hlavička varování */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shrink-0">
              <span className="text-ink text-lg font-black">18+</span>
            </div>
            <p className="text-white text-2xl font-black tracking-wide uppercase">
              Zdravotní upozornění
            </p>
          </div>

          <div className="border-t-2 border-white/30 pt-6 grid md:grid-cols-3 gap-6">
            <div className="flex gap-4">
              <span className="text-white text-2xl shrink-0">⚠</span>
              <p className="text-white text-lg font-semibold leading-relaxed">
                <span className="block text-white/60 text-sm uppercase tracking-widest mb-1">Není určeno osobám mladším 18 let</span>
                Psychomodulační látky mají psychoaktivní účinky. Výrobek není určen k inhalaci, kouření ani transdermálnímu použití.
              </p>
            </div>
            <div className="flex gap-4">
              <span className="text-white text-2xl shrink-0">🚗</span>
              <p className="text-white text-lg font-semibold leading-relaxed">
                <span className="block text-white/60 text-sm uppercase tracking-widest mb-1">Zákaz řízení</span>
                Neužívejte výrobek při, bezprostředně před a v době kratší než 8 hodin před řízením motorového vozidla.
              </p>
            </div>
            <div className="flex gap-4">
              <span className="text-white text-2xl shrink-0">⚕</span>
              <p className="text-white text-lg font-semibold leading-relaxed">
                <span className="block text-white/60 text-sm uppercase tracking-widest mb-1">Zdravotní rizika</span>
                Pravidelné užívání může vést k závislosti. Neužívejte v kombinaci s léky bez konzultace s lékařem. Nevhodné pro těhotné a kojící ženy.
              </p>
            </div>
          </div>

          <p className="mt-6 text-white font-bold text-base">
            Užívání tohoto výrobku může poškodit Vaše zdraví. Dbejte informací pro spotřebitele.
          </p>
          <p className="mt-2 text-white/40 text-sm">
            Dle vyhlášky č. 448/2025 Sb., §12 a přílohy č. 4
          </p>
        </div>
      </div>

      <footer className="bg-ink text-cream/40 px-6 md:px-12 pt-14 pb-10">
        <div className="max-w-6xl mx-auto">
          {/* Logo row */}
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 md:gap-10 pb-10 border-b border-cream/10">
            <Image
              src="/logo.png"
              alt="KraKrám"
              width={200}
              height={200}
              className="h-28 md:h-52 w-auto object-contain opacity-80"
            />
            <div className="flex flex-col md:flex-row gap-10 text-sm text-cream/50 text-center md:text-left">
              <div>
                <p className="text-cream/70 font-semibold mb-2">Pobočky</p>
                <p>nám. F. Křižíka 496/10, Tábor</p>
                <p>Klášterská 79/II, Jindřichův Hradec</p>
                <p>Palackého nám. 54, Dačice</p>
                <p>náměstí ČSA 37, Moravské Budějovice</p>
                <p>Nádražní 90, Havlíčkův Brod</p>
                <p>Smilova 327, Pardubice (brzy otevíráme)</p>
              </div>
              <div>
                <p className="text-cream/70 font-semibold mb-2">Kontakt</p>
                <p>info@ksh-partners.cz</p>
                <p>+420 774 982 675</p>
              </div>
              <div>
                <p className="text-cream/70 font-semibold mb-2">Otevírací doba</p>
                <p>J. Hradec: Po–So 10:00–19:00, Ne 13:00–19:00</p>
                <p className="mt-2">Tábor, Dačice, M. Budějovice, H. Brod: denně 11:00–19:00</p>
              </div>
            </div>
          </div>

          {/* Provozovatel */}
          <div className="pt-6 pb-4 border-b border-cream/10 text-xs text-cream/40 leading-relaxed">
            <p className="text-cream/55 font-semibold mb-1">Provozovatel</p>
            <p>KSH Partners s.r.o. &nbsp;·&nbsp; IČO: 23990368 &nbsp;·&nbsp; Chudenická 1059/30, 102 00 Praha 10 – Hostivař</p>
            <p>Zapsáno v obchodním rejstříku vedeném Městským soudem v Praze, oddíl C, vložka 404410</p>
          </div>

          {/* Bottom row */}
          <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <p>© {year} <span className="text-cream/70 font-medium">KraKrám</span></p>
            <p className="text-center leading-relaxed max-w-md">
              Prodej výhradně osobám starším 18 let. Produkty jsou psychomodulační látky
              ve smyslu vyhl. č.&nbsp;448/2025 Sb. Prodej pouze na kamenných pobočkách.
            </p>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              <a href="/hrozi-zakaz-kratomu" className="text-cream/80 hover:text-cream transition-colors font-semibold">Hrozí zákaz kratomu</a>
              <a href="/blog" className="text-cream/50 hover:text-cream transition-colors">Blog</a>
              {/* Samostatný e-shop s jiným zbožím. Jen odkaz, bez popisu a bez nabídky. */}
              <a href="https://herbkram.cz" className="text-cream/50 hover:text-cream transition-colors">Herbkrám (e-shop, kratom neprodává)</a>
              <a href="/obchodni-podminky" className="text-cream/50 hover:text-cream transition-colors">Obchodní podmínky</a>
              <a href="/zasady-cookies" className="text-cream/50 hover:text-cream transition-colors">Cookies & GDPR</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
