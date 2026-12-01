// Věrnostní kartička: body za zaplacené nákupy, úrovně a odměny.
// Všechna čísla jsou na jednom místě, ať se dají snadno přenastavit.

// Kolik korun zaplaceného zboží dá jeden bod.
export const KC_ZA_BOD = 10;

// Úrovně podle nasbíraných bodů. Dosažením úrovně se na kartičku připíše
// odměna v korunách, která se sama odečte při dalším nákupu.
export const UROVNE = [
  { nazev: "Semínko", od: 0, odmena: 0 },
  { nazev: "Klíček", od: 150, odmena: 30 },
  { nazev: "Lístek", od: 400, odmena: 80 },
  { nazev: "Květ", od: 900, odmena: 200 },
  { nazev: "Zlatý list", od: 2000, odmena: 500 },
] as const;

export function uroven(body: number) {
  const i = Math.max(0, UROVNE.findLastIndex((u) => body >= u.od));
  const dalsi = UROVNE[i + 1];
  return {
    cislo: i,
    ...UROVNE[i],
    dalsi: dalsi ?? null,
    // jak daleko je k další úrovni, 0–1
    postup: dalsi ? (body - UROVNE[i].od) / (dalsi.od - UROVNE[i].od) : 1,
    zbyva: dalsi ? dalsi.od - body : 0,
  };
}

// Kolik korun odměn přibude, když body vzrostou z `pred` na `po`.
export const odmenyMezi = (pred: number, po: number) =>
  UROVNE.filter((u) => u.od > pred && u.od <= po).reduce((a, u) => a + u.odmena, 0);

export const bodyZa = (kc: number) => Math.floor(Math.max(0, kc) / KC_ZA_BOD);

// Vzhled kartičky, který si zákazník volí sám.
export const BARVY = [
  { id: "les", nazev: "Les", od: "#1F4A46", do: "#0E2A28", text: "#F7F4EF", zvyrazneni: "#B4D777" },
  { id: "limeta", nazev: "Limeta", od: "#C8E58E", do: "#8FBF4A", text: "#16302D", zvyrazneni: "#1F4A46" },
  { id: "tresen", nazev: "Třešeň", od: "#E0566F", do: "#8E1B3A", text: "#FFF4F2", zvyrazneni: "#FFD7A8" },
  { id: "pomeranc", nazev: "Pomeranč", od: "#F7A531", do: "#D9601A", text: "#2A1602", zvyrazneni: "#FFF1CF" },
  { id: "noc", nazev: "Noc", od: "#3B2F63", do: "#151028", text: "#F3EEFF", zvyrazneni: "#C9B6FF" },
  { id: "pisek", nazev: "Písek", od: "#EFE3CF", do: "#D8C4A2", text: "#2B2418", zvyrazneni: "#1F4A46" },
] as const;
export const VZORY = [
  { id: "listy", nazev: "Lístky" },
  { id: "vlny", nazev: "Vlny" },
  { id: "tecky", nazev: "Tečky" },
  { id: "ciste", nazev: "Čistá" },
] as const;

export type BarvaId = (typeof BARVY)[number]["id"];
export type VzorId = (typeof VZORY)[number]["id"];
// Od kolika korun zaplaceného zboží je nákup „větší“ a dá samolepku.
export const SAMOLEPKA_OD_KC = 500;

// Samolepky: za každý větší zaplacený nákup jedna. Zákazník si vybere, která to
// bude, a na kartě si ji posune, zvětší a pootočí.
export const SAMOLEPKY = [
  { id: "list", nazev: "Lístek" },
  { id: "tresen", nazev: "Třešeň" },
  { id: "pomeranc", nazev: "Pomeranč" },
  { id: "mesic", nazev: "Měsíc" },
  { id: "hvezda", nazev: "Hvězda" },
  { id: "srdce", nazev: "Srdce" },
  { id: "blesk", nazev: "Blesk" },
  { id: "smajlik", nazev: "Smajlík" },
  { id: "kaktus", nazev: "Kaktus" },
  { id: "slunce", nazev: "Slunce" },
] as const;
export type SamolepkaId = (typeof SAMOLEPKY)[number]["id"];
// x, y = střed v procentech karty; s = velikost (1 = základní); r = pootočení ve stupních
export type Nalepena = { typ: SamolepkaId; x: number; y: number; s: number; r: number };
export const MAX_SAMOLEPEK = 12;

export type VzhledKarty = { barva: BarvaId; vzor: VzorId; napis: string; samolepky?: Nalepena[] };
export const VYCHOZI_KARTA: VzhledKarty = { barva: "les", vzor: "listy", napis: "", samolepky: [] };

const mezi = (v: unknown, od: number, po: number, jinak: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(po, Math.max(od, Math.round(n * 100) / 100)) : jinak;
};

// Samolepky z prohlížeče: jen známé druhy, hodnoty v mezích a nejvýš tolik,
// kolik jich zákazník nákupy získal.
export function cisteSamolepky(vstup: unknown, kolik: number): Nalepena[] {
  let pole: unknown = vstup;
  if (typeof vstup === "string") {
    try {
      pole = JSON.parse(vstup);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(pole)) return [];
  return pole
    .filter((x) => x && SAMOLEPKY.some((s) => s.id === x.typ))
    .slice(0, Math.max(0, Math.min(kolik, MAX_SAMOLEPEK)))
    .map((x) => ({
      typ: x.typ as SamolepkaId,
      x: mezi(x.x, 0, 100, 50),
      y: mezi(x.y, 0, 100, 50),
      s: mezi(x.s, 0.5, 1.8, 1),
      r: mezi(x.r, -180, 180, 0),
    }));
}

export function cistaKarta(
  barva: unknown,
  vzor: unknown,
  napis: unknown,
  samolepky: unknown = [],
  kolikSamolepek = 0,
): VzhledKarty {
  return {
    samolepky: cisteSamolepky(samolepky, kolikSamolepek),
    barva: BARVY.some((b) => b.id === barva) ? (barva as BarvaId) : VYCHOZI_KARTA.barva,
    vzor: VZORY.some((v) => v.id === vzor) ? (vzor as VzorId) : VYCHOZI_KARTA.vzor,
    // krátký nápis na kartě: jen písmena, číslice, mezera a pár znamének
    napis: typeof napis === "string" ? napis.replace(/[^\p{L}\p{N} .,!'&-]/gu, "").trim().slice(0, 22) : "",
  };
}
