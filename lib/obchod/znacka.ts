// Jméno e-shopu a údaje o prodávajícím na jednom místě. E-shop běží pod vlastní
// značkou na vlastní doméně; se stránkami prodejen ho spojuje jen osobní odběr.

export const ZNACKA = "Herbkrám";
export const DOMENA = "herbkram.cz";

export const PRODAVAJICI = {
  jmeno: "Matyáš Haruda",
  ico: "22334513",
  sidlo: "Horní Skrýchov 93, 377 01 Horní Skrýchov",
  zapis: "Fyzická osoba zapsaná v živnostenském rejstříku",
  dph: "Není plátce DPH",
  email: "info@herbkram.cz",
  telefon: "725 703 243",
};

// Kam zákazníci posílají vrácené a reklamované zboží (provozovna, ne sídlo).
export const ADRESA_VRACENI = `${ZNACKA}, Klášterská 79/II, 377 01 Jindřichův Hradec`;

export const prodavajiciRadek = `${PRODAVAJICI.jmeno}, IČO ${PRODAVAJICI.ico}, ${PRODAVAJICI.sidlo}`;

export const kontaktRadek = [PRODAVAJICI.email, PRODAVAJICI.telefon && `telefon ${PRODAVAJICI.telefon}`]
  .filter(Boolean)
  .join(", ");
