// Pobočky KraKrám — jediné místo s jejich údaji (úvodní stránka i sortiment).
// sklad = adresa veřejného skladu pobočky v PML (Admin → Web prodejny → Adresa
// pro web). Klíč v ní jen zpřístupňuje skladem ano/ne, které je na webu stejně
// vidět; po přegenerování v PML ho stačí přepsat tady nebo přebít proměnnou
// prostředí `skladEnv` ve Vercelu.

// Upravená otevírací doba přes svátky: řádky [dny, čas]. Ukazuje se u pobočky
// do konce dne `do` (český čas), pak sama zmizí. Pobočka bez `svatky` má běžnou dobu.
export type Svatky = { nadpis: string; do: string; radky: [string, string][] };

export const SVATKY_DO = "2027-01-01";
const VANOCE = "Vánoční otevírací doba";

export type Pobocka = {
  slug: string;
  skladEnv: string;
  sklad: string;
  city: string;
  address: string;
  zip: string;
  hours: string;
  status: "open" | "soon";
  badge: string | null;
  photo: string | null;
  mapsLink: string;
  // Dočasné upozornění (např. mimořádně zavřeno). Ukazuje se do konce dne `do`
  // (český čas), pak samo zmizí.
  oznameni?: { text: string; do: string };
  svatky?: Svatky;
};

export const branches: Pobocka[] = [
  {
    slug: "tabor",
    sklad: "https://pml-system.cz/verejne/v1/sklad/tgAZvKDAll3TMauAACwMzDxRAgKVSa59",
    skladEnv: "PML_SKLAD_TABOR",
    city: "Tábor",
    address: "nám. F. Křižíka 496/10",
    zip: "390 01 Tábor",
    hours: "Po–Ne: 11:00–19:00",
    status: "open",
    badge: null,
    svatky: {
      nadpis: VANOCE,
      do: SVATKY_DO,
      radky: [
        ["21.–23. 12.", "11:00–19:00"],
        ["24. 12.", "10:00–14:00"],
        ["25. 12.", "11:00–15:00"],
        ["26.–30. 12.", "11:00–19:00"],
        ["31. 12.", "11:00–17:00"],
        ["1. 1.", "13:00–18:00"],
      ],
    },
    photo: "/pobocka-tabor.jpg",
    mapsLink:
      "https://maps.google.com/maps?q=nám.+F.+Křižíka+496%2F10,+Tábor",
  },
  {
    slug: "jindrichuv-hradec",
    sklad: "https://pml-system.cz/verejne/v1/sklad/jjgIrXwOVNI6lasB2aV8MPXpfDliaSNL",
    skladEnv: "PML_SKLAD_JH",
    city: "Jindřichův Hradec",
    address: "Klášterská 79/II",
    zip: "377 01 Jindřichův Hradec",
    hours: "Po–So: 10:00–19:00 · Ne: 13:00–19:00",
    status: "open",
    badge: null,
    svatky: {
      nadpis: VANOCE,
      do: SVATKY_DO,
      radky: [
        ["21.–23. 12.", "10:00–19:00"],
        ["24. 12.", "10:00–13:00"],
        ["25. 12.", "10:00–12:00 a 16:00–19:00"],
        ["26.–30. 12.", "10:00–19:00"],
        ["31. 12.", "10:00–17:00"],
        ["1. 1.", "13:00–17:00"],
      ],
    },
    photo: "/pobocka-jh.jpg",
    mapsLink:
      "https://maps.google.com/maps?q=Klášterská+79,+377+01+Jindřichův+Hradec",
  },
  {
    slug: "dacice",
    sklad: "https://pml-system.cz/verejne/v1/sklad/Z2mFKk8Caws0YN6lfcYpLttoefzb0-C0",
    skladEnv: "PML_SKLAD_DACICE",
    city: "Dačice",
    address: "Palackého nám. 54",
    zip: "380 01 Dačice",
    hours: "Po–Ne: 11:00–19:00",
    status: "open",
    badge: null,
    svatky: {
      nadpis: VANOCE,
      do: SVATKY_DO,
      radky: [
        ["21.–23. 12.", "11:00–19:00"],
        ["24. 12.", "zavřeno"],
        ["25. 12.", "zavřeno"],
        ["26. 12.", "11:00–17:00"],
        ["27.–31. 12.", "11:00–19:00"],
        ["1. 1.", "zavřeno"],
      ],
    },
    oznameni: {
      text: "Tento víkend (24.–25. 10.) je pobočka z technických důvodů zavřená. Omlouváme se.",
      do: "2026-10-25",
    },
    photo: "/pobocka-dacice.jpg",
    mapsLink:
      "https://maps.google.com/maps?q=Palackého+nám.+54,+380+01+Dačice",
  },
  {
    slug: "moravske-budejovice",
    sklad: "https://pml-system.cz/verejne/v1/sklad/ZYg3xqdJIaInoqodDWAWY-9cN8IckuZT",
    skladEnv: "PML_SKLAD_MB",
    city: "Moravské Budějovice",
    address: "náměstí ČSA 37",
    zip: "676 02 Moravské Budějovice",
    hours: "Po–Ne: 11:00–19:00",
    status: "open",
    badge: null,
    svatky: {
      nadpis: VANOCE,
      do: SVATKY_DO,
      radky: [
        ["21.–23. 12.", "11:00–19:00"],
        ["24. 12.", "10:00–14:00"],
        ["25. 12.", "10:00–14:00"],
        ["26.–30. 12.", "11:00–19:00"],
        ["31. 12.", "11:00–16:00"],
        ["1. 1.", "13:00–18:00"],
      ],
    },
    photo: "/pobocka-mb.jpg",
    mapsLink:
      "https://maps.google.com/maps?q=náměstí+ČSA+37,+676+02+Moravské+Budějovice",
  },
  {
    slug: "havlickuv-brod",
    sklad: "https://pml-system.cz/verejne/v1/sklad/txlOntynmV0-AlF5u5aK8oYVeHWPQhq7",
    skladEnv: "PML_SKLAD_HB",
    city: "Havlíčkův Brod",
    address: "Nádražní 90",
    zip: "580 01 Havlíčkův Brod",
    hours: "Po–Ne: 11:00–19:00",
    status: "open",
    badge: null,
    svatky: {
      nadpis: VANOCE,
      do: SVATKY_DO,
      radky: [
        ["21.–23. 12.", "11:00–19:00"],
        ["24. 12.", "11:00–15:00"],
        ["25.–30. 12.", "11:00–19:00"],
        ["31. 12.", "11:00–17:00"],
        ["1. 1.", "13:00–18:00"],
      ],
    },
    photo: "/pobocka-hb.jpg",
    mapsLink:
      "https://maps.google.com/maps?q=Nádražní+90,+580+01+Havlíčkův+Brod",
  },
  {
    // Připravovaná pobočka: sklad v PML zatím není, odkaz na sortiment se
    // neukazuje. Po otevření: status "open", badge null, hodiny, fotka, sklad.
    slug: "pardubice",
    sklad: "",
    skladEnv: "PML_SKLAD_PARDUBICE",
    city: "Pardubice",
    address: "Smilova 327",
    zip: "530 02 Pardubice",
    hours: "Otevírací dobu brzy upřesníme",
    status: "soon",
    badge: "Brzy otevíráme",
    photo: null,
    mapsLink:
      "https://maps.google.com/maps?q=Smilova+327,+530+02+Pardubice",
  },
];

export function najdiPobocku(slug: string) {
  return branches.find((b) => b.slug === slug);
}
