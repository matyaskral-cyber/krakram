// Jméno e-shopu a údaje o prodávajícím na jednom místě. E-shop běží pod vlastní
// značkou na vlastní doméně; se stránkami prodejen ho spojuje jen osobní odběr.

export const ZNACKA = "Herbkrám";
export const DOMENA = "herbkram.cz";

export const PRODAVAJICI = {
  jmeno: "Záviš Čuchna",
  ico: "19431805",
  sidlo: "Bystřická 256, 378 62 Kunžak",
  zapis: "Fyzická osoba zapsaná v živnostenském rejstříku",
  dph: "Není plátce DPH",
  // Doplnit před spuštěním. Dokud je prázdné, na webu se kontakt neukazuje.
  email: "",
  telefon: "",
};

export const prodavajiciRadek = `${PRODAVAJICI.jmeno}, IČO ${PRODAVAJICI.ico}, ${PRODAVAJICI.sidlo}`;

export const kontaktRadek = [PRODAVAJICI.email, PRODAVAJICI.telefon && `telefon ${PRODAVAJICI.telefon}`]
  .filter(Boolean)
  .join(", ");
