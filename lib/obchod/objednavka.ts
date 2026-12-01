// Výpočet objednávky. Stejný kód běží v prohlížeči (pokladna ukazuje ceny)
// i na serveru — ten si všechno spočítá znovu a cenám z prohlížeče nevěří.

import {
  DOPRAVA_ZDARMA_OD,
  najdiProdukt,
  type Produkt,
  type Varianta,
} from "./produkty";

export type Polozka = { slug: string; varianta: string; ks: number };
export type Radek = Polozka & { produkt: Produkt; v: Varianta };

export type DopravaId = "vydejna" | "kuryr" | "odber";
export type PlatbaId = "karta" | "prevod" | "prodejna";

export const MAX_KS = 20;
// Platí se předem (karta, převod). Platba až u pultu je vypnutá; kdyby se
// zapnula, věk by při ní ověřila obsluha podle dokladu.
export const PLATBA_NA_PRODEJNE = false;
export const REZERVACE_BEZ_OVERENI = true;

export const DOPRAVY: {
  id: DopravaId;
  nazev: string;
  popis: string;
  cena: number;
}[] = [
  {
    id: "vydejna",
    nazev: "Výdejní místo Zásilkovny",
    popis: "Výdejní místa i boxy po celém Česku",
    cena: 79,
  },
  {
    id: "kuryr",
    nazev: "Kurýr na adresu",
    popis: "Doveze až ke dveřím",
    cena: 129,
  },
  {
    id: "odber",
    nazev: "Vyzvednu na prodejně",
    popis: "Zdarma, na kterékoli z pěti prodejen",
    cena: 0,
  },
];

export const PLATBY: {
  id: PlatbaId;
  nazev: string;
  popis: string;
  cena: number;
  doprava: DopravaId[];
}[] = [
  {
    id: "karta",
    nazev: "Kartou online",
    popis: "Karta, Apple Pay nebo Google Pay",
    cena: 0,
    doprava: ["vydejna", "kuryr", "odber"],
  },
  {
    id: "prevod",
    nazev: "Převodem přes QR kód",
    popis: "Kód naskenujete v bankovní aplikaci",
    cena: 0,
    doprava: ["vydejna", "kuryr", "odber"],
  },
  {
    id: "prodejna",
    nazev: "Až na prodejně",
    popis: "Hotově nebo kartou při vyzvednutí",
    cena: 0,
    doprava: ["odber"],
  },
];

// Co je zapojené (viz server/nastaveni.ts). Co zapojené není, pokladna
// nenabídne a server nepřijme.
export type Moznosti = {
  karta: boolean;
  prevod: boolean;
  vekOnline: boolean;
  // výdejní místa Zásilkovny (jdou dočasně vypnout, třeba než dopravce schválí účet)
  vydejna?: boolean;
};
export const VSE: Moznosti = { karta: true, prevod: true, vekOnline: true, vydejna: true };

export const platbyPro = (doprava: DopravaId, m: Moznosti = VSE) =>
  PLATBY.filter(
    (p) =>
      p.doprava.includes(doprava) &&
      (p.id !== "prodejna" || PLATBA_NA_PRODEJNE) &&
      (p.id !== "karta" || m.karta) &&
      (p.id !== "prevod" || m.prevod),
  );

export function radky(polozky: Polozka[]): Radek[] {
  return polozky.flatMap((p) => {
    const produkt = najdiProdukt(p.slug);
    const v = produkt?.varianty.find((x) => x.id === p.varianta);
    // zboží označené „brzy“ ještě objednat nejde
    return produkt && v && !produkt.brzy ? [{ ...p, produkt, v }] : [];
  });
}

export function spocitej(
  polozky: Polozka[],
  dopravaId: DopravaId,
  platbaId: PlatbaId,
  m: Moznosti = VSE,
  // sleva ze zboží v procentech (první nákup s účtem); určuje ji server
  slevaProc = 0,
  // koruny odměn z věrnostní kartičky, které má zákazník k dispozici
  kreditKc = 0,
) {
  const r = radky(polozky);
  const zbozi = r.reduce((a, x) => a + x.ks * x.v.cena, 0);

  // Zboží s kolkem: věk se ověřuje, ostatní je sběratelské a neověřuje se.
  const vekZbozi = r.filter((x) => x.produkt.vek === "online");
  // Bez ověřovací služby jde zboží s kolkem jen přes pult: vyzvednutí
  // a platba na prodejně, kde věk ověří obsluha podle dokladu. Když je
  // i platba na prodejně vypnutá, takové zboží objednat nejde vůbec.
  const jenPult = vekZbozi.length > 0 && !m.vekOnline;
  const platbyK = (id: DopravaId) =>
    platbyPro(id, m).filter((x) => !jenPult || x.id === "prodejna");
  const dopravy = DOPRAVY.filter(
    (x) => platbyK(x.id).length > 0 && (x.id !== "vydejna" || m.vydejna !== false),
  );
  // nelze = s tímhle košíkem a nastavením není jak objednat
  const nelze = dopravy.length === 0;
  const d = dopravy.find((x) => x.id === dopravaId) ?? dopravy[0] ?? DOPRAVY[0];
  const platby = platbyK(d.id);
  const p = platby.find((x) => x.id === platbaId) ?? platby[0] ?? PLATBY[0];
  const doprava = zbozi >= DOPRAVA_ZDARMA_OD ? 0 : d.cena;
  const sleva = slevaProc > 0 ? Math.round((zbozi * slevaProc) / 100) : 0;
  // odměna pokryje nejvýš zboží, dopravu ne
  const odmena = Math.max(0, Math.min(kreditKc, zbozi - sleva));

  // Rezervace s platbou u pultu: věk ověří obsluha, online krok odpadá.
  const naProdejne =
    REZERVACE_BEZ_OVERENI && d.id === "odber" && p.id === "prodejna";

  return {
    radky: r,
    dopravy,
    platby,
    jenPult,
    nelze,
    d,
    p,
    zbozi,
    sleva,
    odmena,
    doprava,
    platba: p.cena,
    celkem: zbozi - sleva - odmena + doprava + p.cena,
    vekZbozi,
    overitVek: vekZbozi.length > 0 && !naProdejne,
  };
}

export type Zakaznik = {
  jmeno: string;
  prijmeni: string;
  email: string;
  telefon: string;
};

export type Adresa = { ulice: string; mesto: string; psc: string };

export type StavPlatby = "ceka" | "zaplaceno" | "zruseno";

export type Objednavka = {
  cislo: string;
  vytvoreno: string;
  polozky: Polozka[];
  ceny: { zbozi: number; doprava: number; platba: number; celkem: number; sleva?: number; odmena?: number };
  // účet zákazníka, pokud objednával přihlášený
  ucet?: string;
  // body připsané na věrnostní kartičku po zaplacení
  body?: number;
  // nákup byl dost velký na samolepku
  samolepka?: boolean;
  doprava: {
    id: DopravaId;
    // výdejní místo, nebo slug prodejny u osobního odběru
    misto?: string;
    adresa?: Adresa;
  };
  platba: {
    id: PlatbaId;
    stav: StavPlatby;
    brana?: string;
    idPlatby?: string;
  };
  zakaznik: Zakaznik;
  // online = ověřeno v pokladně, prodejna = ověří obsluha u pultu,
  // zadne = v košíku je jen sběratelské zboží, věk se neověřuje
  vek: { zpusob: "online" | "prodejna" | "zadne"; metoda?: string };
  poznamka?: string;
  // Zapisuje obsluha ve správě: odesláno (nebo připraveno k vyzvednutí), zrušeno.
  vyrizeni?: { stav: "odeslano" | "zruseno"; kdy: string };
  // Zásilka založená v Zásilkovně ze správy objednávek.
  zasilka?: { id: string; carovyKod: string };
};

// To, co pokladna posílá na server.
export type Pozadavek = {
  polozky: Polozka[];
  doprava: DopravaId;
  platba: PlatbaId;
  misto?: string;
  adresa?: Adresa;
  zakaznik: Zakaznik;
  poznamka?: string;
  souhlas: boolean;
};
