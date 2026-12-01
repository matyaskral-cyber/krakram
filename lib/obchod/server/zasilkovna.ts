// Podání zásilky do Zásilkovny přímo ze správy objednávek (API REST/XML,
// docs.packeta.com). Bez hesla API je vypnuté a balíky se podávají ručně
// v klientské sekci.
//
//   ZASILKOVNA_API_HESLO     heslo API z klientské sekce (ne klíč mapy)
//   ZASILKOVNA_ODESILATEL    označení odesílatele z klientské sekce, výchozí „herbkram“
//
// NAPSÁNO PODLE DOKUMENTACE; první ostrou zásilku je potřeba zkontrolovat
// v klientské sekci. Zásilkovna nic neúčtuje, dokud balík fyzicky nepřevezme.

import { radky, type Objednavka } from "../objednavka";

const e = process.env;
const API = "https://www.zasilkovna.cz/api/rest";
const HESLO = e.ZASILKOVNA_API_HESLO || "";
const ODESILATEL = e.ZASILKOVNA_ODESILATEL || "herbkram";
// Doručení na adresu po Česku (dopravce „CZ Zásilkovna domů“)
const NA_ADRESU = 106;

export const zasilkovnaZapnuta = () => Boolean(HESLO);

const x = (s: string | number) =>
  String(s).replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[z]!);
const tag = (jmeno: string, hodnota: string | number | undefined) =>
  hodnota === undefined || hodnota === "" ? "" : `<${jmeno}>${x(hodnota)}</${jmeno}>`;
// Zásilkovna ve jméně snese jen písmena, číslice a pár znamének.
const jmeno = (s: string) => s.replace(/[^\p{L}\p{N} ,.'\-&()]/gu, " ").trim().slice(0, 32) || "-";
const zOdpovedi = (xml: string, co: string) =>
  xml.match(new RegExp(`<${co}>([\\s\\S]*?)</${co}>`))?.[1] ?? "";

// Hmotnost balíku v kg: obsah podle gramáže variant + obal. Zboží je lehké,
// takže jde o odhad pro ceník dopravce, ne o vážení.
function hmotnost(o: Objednavka) {
  const obsah = radky(o.polozky).reduce((a, r) => {
    const g = Number(r.v.nazev.match(/([\d.,]+)\s*g\b/)?.[1]?.replace(",", ".") ?? 10);
    return a + r.ks * (g + 15); // 15 g na obal jednoho kusu
  }, 0);
  return Math.max(0.1, Math.round((obsah + 80) / 10) / 100);
}

async function zavolej(telo: string) {
  const odpoved = await fetch(API, {
    method: "POST",
    headers: { "content-type": "text/xml; charset=utf-8" },
    body: `<?xml version="1.0" encoding="utf-8"?>${telo}`,
    cache: "no-store",
  });
  const xml = await odpoved.text();
  if (zOdpovedi(xml, "status") !== "ok") {
    // U chybných údajů vrací Zásilkovna seznam <fault> s názvem pole a popisem.
    const podrobne = [...xml.matchAll(/<fault>\s*<name>([^<]*)<\/name>\s*<fault>([^<]*)<\/fault>/g)]
      .map((m) => `${m[1]}: ${m[2]}`)
      .join("; ");
    throw new Error(podrobne || zOdpovedi(xml, "string") || `Zásilkovna odpověděla ${odpoved.status}`);
  }
  return xml;
}

// Založí zásilku. Vrací její číslo a čárový kód (ten je i na štítku).
export async function podejZasilku(o: Objednavka) {
  if (o.doprava.id === "odber") throw new Error("Osobní odběr se do Zásilkovny nepodává.");
  const d = o.doprava;
  let kam: string;
  if (d.id === "vydejna") {
    // Výdejnu vybírá zákazník na mapě; její číslo je v textu „… (č. 1234)“.
    const cislo = d.misto?.match(/\(č\.\s*(\d+)\)\s*$/)?.[1];
    if (!cislo) throw new Error("U objednávky chybí číslo výdejního místa. Podejte ji ručně.");
    kam = tag("addressId", cislo);
  } else {
    const a = d.adresa!;
    // „Dlouhá 12/3a“ → ulice a číslo domu zvlášť
    const m = a.ulice.match(/^(.*?)[\s,]+(\d[\w/-]*)$/);
    kam =
      tag("addressId", NA_ADRESU) +
      tag("street", (m ? m[1] : a.ulice).slice(0, 32)) +
      tag("houseNumber", (m ? m[2] : "0").slice(0, 16)) +
      tag("city", a.mesto.slice(0, 32)) +
      tag("zip", a.psc);
  }
  const cisla = o.zakaznik.telefon.replace(/[^\d+]/g, "");
  const telefon = /^\d{9}$/.test(cisla) ? `+420${cisla}` : cisla;
  const plnolety = radky(o.polozky).some((r) => r.produkt.vek === "online");

  const xml = await zavolej(
    `<createPacket>${tag("apiPassword", HESLO)}<packetAttributes>` +
      tag("number", o.cislo) +
      tag("name", jmeno(o.zakaznik.jmeno)) +
      tag("surname", jmeno(o.zakaznik.prijmeni)) +
      tag("email", o.zakaznik.email) +
      tag("phone", telefon) +
      kam +
      tag("currency", "CZK") +
      tag("value", o.ceny.zbozi) +
      tag("weight", hmotnost(o)) +
      tag("eshop", ODESILATEL) +
      // zboží s ověřením věku vydá Zásilkovna jen plnoletému proti dokladu
      (plnolety ? tag("adultContent", 1) : "") +
      `</packetAttributes></createPacket>`,
  );
  const id = zOdpovedi(xml, "id");
  if (!id) throw new Error("Zásilkovna nevrátila číslo zásilky.");
  return { id, carovyKod: zOdpovedi(xml, "barcode") || `Z${id}` };
}

// Štítek A6 jako PDF.
export async function stitek(id: string) {
  const xml = await zavolej(
    `<packetLabelPdf>${tag("apiPassword", HESLO)}${tag("packetId", id)}${tag("format", "A6 on A6")}${tag("offset", 0)}</packetLabelPdf>`,
  );
  return Buffer.from(zOdpovedi(xml, "result"), "base64");
}

export const sledovani = (carovyKod: string) =>
  `https://tracking.packeta.com/cs/?id=${encodeURIComponent(carovyKod)}`;
