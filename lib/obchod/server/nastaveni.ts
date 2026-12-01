// Co je zapnuté. Bez proměnných prostředí běží e-shop v ukázkovém režimu:
// platba i ověření věku se jen předvádějí a nikam se nic neposílá.
//
//   OBCHOD_TAJEMSTVI   náhodný řetězec, kterým se podepisují objednávky
//   OBCHOD_UCET        číslo účtu pro QR platbu (IBAN nebo 123-456789/0100)
//   OBCHOD_BRANA       „gopay“ zapne ostrou platební bránu
//   GOPAY_GOID, GOPAY_CLIENT_ID, GOPAY_CLIENT_SECRET
//   GOPAY_OSTRY        „1“ = ostrý provoz, jinak zkušební prostředí GoPay
//   FIO_TOKEN          token Fio banky zapne automatické párování převodů
//   OVER18_KLIC        klíč služby Ověř18 zapne ostré ověřování věku
//   KV_REST_API_URL, KV_REST_API_TOKEN   databáze objednávek (Upstash Redis)
//   OBCHOD_SMTP_UZIVATEL, OBCHOD_SMTP_HESLO   odesílání e-mailů přes schránku (smtp.ts)
//   RESEND_API_KEY     odesílání e-mailů přes resend.com (když není SMTP)
//   OBCHOD_EMAIL_OD    odesílatel, např. „Herbkrám <objednavky@herbkram.cz>“
//   OBCHOD_EMAIL_OBSLUHA   kam chodí nové objednávky (víc adres čárkou)
//   OBCHOD_PRODAVAJICI     řádek s prodávajícím do patičky e-mailů
//   OBCHOD_SPRAVA_HESLO    heslo do správy objednávek (/obchod/sprava)
//   NEXT_PUBLIC_ZASILKOVNA_KLIC   klíč API Zásilkovny zapne mapu výdejen
//   ZASILKOVNA_API_HESLO, ZASILKOVNA_ODESILATEL   podání zásilek ze správy (zasilkovna.ts)
//   OBCHOD_OSTRY       „1“ = ostrý provoz: zmizí poznámky Návrh a všechno
//                      ukázkové (zkušební platba, zkušební ověření věku) se vypne
//   OBCHOD_BEZ_VYDEJEN  „1“ = dočasně nenabízet výdejní místa Zásilkovny
//   OBCHOD_INDEXOVAT   „1“ = pustit vyhledávače (jen v ostrém provozu)

import type { Moznosti } from "../objednavka";
import { naIban } from "../qr";

const e = process.env;
const tajemstvi = Boolean(e.OBCHOD_TAJEMSTVI);

export const nastaveni = {
  tajemstvi,
  // Ostré služby se zapnou jen s vlastním tajemstvím. Bez něj by šel podpis
  // objednávky nebo ověření věku podvrhnout.
  brana:
    tajemstvi &&
    e.OBCHOD_BRANA === "gopay" &&
    e.GOPAY_GOID &&
    e.GOPAY_CLIENT_ID &&
    e.GOPAY_CLIENT_SECRET
      ? ("gopay" as const)
      : ("test" as const),
  // Ostré ověřování věku přes službu Ověř18 (over18.cz): klíč OVER18_KLIC.
  vek: tajemstvi && e.OVER18_KLIC ? ("over18" as const) : ("test" as const),
  over18Klic: e.OVER18_KLIC ?? "",
  iban: e.OBCHOD_UCET ? naIban(e.OBCHOD_UCET) : null,
  ostry: e.OBCHOD_OSTRY === "1",
  // Vyhledávače se pouštějí zvlášť (OBCHOD_INDEXOVAT=1), až sedí ceny a texty.
  indexovat: e.OBCHOD_OSTRY === "1" && e.OBCHOD_INDEXOVAT === "1",
};

// Co pokladna smí nabídnout. V návrhu všechno (ukázkově), v ostrém provozu
// jen to, co je opravdu zapojené: karta s bránou, převod s číslem účtu,
// zboží s ověřením věku na dálku jen s ověřovací službou.
export const moznosti = (): Moznosti => ({
  karta: !nastaveni.ostry || nastaveni.brana === "gopay",
  prevod: !nastaveni.ostry || Boolean(nastaveni.iban),
  vekOnline: !nastaveni.ostry || nastaveni.vek === "over18",
  vydejna: e.OBCHOD_BEZ_VYDEJEN !== "1",
});
