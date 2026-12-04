// Kontakty pro stránku /vyzva.
// Ověřeno 4. 12. 2026 na oficiálních webech: psp.cz (karty poslanců, 10. volební období),
// msp.gov.cz, mzd.gov.cz a vlada.gov.cz (elektronické podatelny).
// Při změně složení vlády nebo výboru seznam projít znovu a přepsat datum.

export const KONTAKTY_STAV_K = "4. 12. 2026";

export type Adresat = {
  id: string;
  jmeno: string;
  funkce: string;
  klub?: string;
  osloveni: string;
  maily: string[];
};

export type Skupina = {
  id: string;
  nazev: string;
  popis: string;
  poznamka?: string;
  lide: Adresat[];
};

export const SKUPINY: Skupina[] = [
  {
    id: "vlada",
    nazev: "Vláda",
    popis:
      "O nařízení, kterým by se kratom přeřadil mezi zařazené psychoaktivní látky, rozhoduje vláda. Sněmovna o něm nehlasuje.",
    lide: [
      { id: "tejc", jmeno: "Jeroným Tejc", funkce: "ministr spravedlnosti, předseda Legislativní rady vlády", osloveni: "Vážený pane ministře", maily: ["posta@msp.gov.cz"] },
      { id: "p6491", jmeno: "Mgr. et Mgr. Adam Vojtěch, MHA", funkce: "ministr zdravotnictví, poslanec za Jihočeský kraj", klub: "ANO", osloveni: "Vážený pane ministře", maily: ["vojtecha@psp.cz", "podatelna@mzd.gov.cz"] },
      { id: "p6150", jmeno: "Ing. Andrej Babiš", funkce: "předseda vlády", klub: "ANO", osloveni: "Vážený pane předsedo vlády", maily: ["babisa@psp.cz", "posta@vlada.gov.cz"] },
    ],
  },
  {
    id: "vybor",
    nazev: "Výbor pro zdravotnictví Poslanecké sněmovny",
    popis:
      "Garanční výbor, který projednává novelu zákona o návykových látkách (lex kratom, sněmovní tisk 321).",
    lide: [
      { id: "p6534", jmeno: "MUDr. Jiří Mašek", funkce: "předseda výboru", klub: "ANO", osloveni: "Vážený pane předsedo", maily: ["masekj@psp.cz"] },
      { id: "p6447", jmeno: "MUDr. Kamal Farhan", funkce: "místopředseda výboru", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["farhank@psp.cz"] },
      { id: "p6804", jmeno: "MUDr. Zdenka Němečková Crkvenjaš, MBA", funkce: "místopředsedkyně výboru", klub: "ODS", osloveni: "Vážená paní poslankyně", maily: ["crkvenjasz@psp.cz"] },
      { id: "p6555", jmeno: "MUDr. Tom Philipp, Ph.D., MBA", funkce: "místopředseda výboru", klub: "KDU-ČSL", osloveni: "Vážený pane poslanče", maily: ["philippt@psp.cz"] },
      { id: "p6783", jmeno: "MUDr. Jan Síla", funkce: "místopředseda výboru", klub: "SPD", osloveni: "Vážený pane poslanče", maily: ["silaj@psp.cz"] },
      { id: "p6482", jmeno: "prof. MUDr. Vlastimil Válek, CSc., MBA, EBIR", funkce: "místopředseda výboru", klub: "TOP 09", osloveni: "Vážený pane poslanče", maily: ["valekv@psp.cz"] },
      { id: "p7054", jmeno: "JUDr. Renata Vesecká, Ph.D.", funkce: "místopředsedkyně výboru", klub: "Motoristé", osloveni: "Vážená paní poslankyně", maily: ["veseckar@psp.cz"] },
      { id: "p6254", jmeno: "prof. MUDr. Věra Adámková, CSc.", funkce: "členka výboru", klub: "ANO", osloveni: "Vážená paní poslankyně", maily: ["adamkovav@psp.cz"] },
      { id: "p6185", jmeno: "MUDr. Milan Brázdil", funkce: "člen výboru", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["brazdilm@psp.cz"] },
      { id: "p6431", jmeno: "Mgr. Lenka Dražilová, MBA", funkce: "členka výboru", klub: "ANO", osloveni: "Vážená paní poslankyně", maily: ["draziloval@psp.cz"] },
      { id: "p6750", jmeno: "Mgr. Josef Flek", funkce: "člen výboru", klub: "STAN", osloveni: "Vážený pane poslanče", maily: ["flekj@psp.cz"] },
      { id: "p6552", jmeno: "MUDr. Zdeněk Hřib", funkce: "člen výboru", klub: "Piráti", osloveni: "Vážený pane poslanče", maily: ["hribz@psp.cz"] },
      { id: "p6201", jmeno: "MUDr. Miloslav Janulík", funkce: "člen výboru", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["janulikm@psp.cz"] },
      { id: "p6209", jmeno: "MUDr. David Kasal, MHA", funkce: "člen výboru", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["kasald@psp.cz"] },
      { id: "p6732", jmeno: "PhDr. Ivana Mádlová, Ph.D., MBA", funkce: "členka výboru", klub: "ANO", osloveni: "Vážená paní poslankyně", maily: ["madlovai@psp.cz"] },
      { id: "p6468", jmeno: "Mgr. Ing. Taťána Malá", funkce: "členka výboru", klub: "ANO", osloveni: "Vážená paní poslankyně", maily: ["malat@psp.cz"] },
      { id: "p6225", jmeno: "Mgr. Jana Pastuchová", funkce: "členka výboru", klub: "ANO", osloveni: "Vážená paní poslankyně", maily: ["pastuchovaj@psp.cz"] },
      { id: "p7067", jmeno: "MUDr. Jiří Penc", funkce: "člen výboru", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["pencj@psp.cz"] },
      { id: "p7036", jmeno: "Mgr. Václav Pláteník, M.A., LL.M.", funkce: "člen výboru", klub: "KDU-ČSL", osloveni: "Vážený pane poslanče", maily: ["platenikv@psp.cz"] },
      { id: "p7043", jmeno: "Mgr. Štěpán Slovák", funkce: "člen výboru", klub: "ODS", osloveni: "Vážený pane poslanče", maily: ["slovaks@psp.cz"] },
      { id: "p6763", jmeno: "Mgr. Michaela Šebelová", funkce: "členka výboru", klub: "STAN", osloveni: "Vážená paní poslankyně", maily: ["sebelovam@psp.cz"] },
      { id: "p7046", jmeno: "MUDr. Eva Šrámková", funkce: "členka výboru", klub: "Piráti", osloveni: "Vážená paní poslankyně", maily: ["sramkovae@psp.cz"] },
      { id: "p6786", jmeno: "MUDr. Róbert Teleky, MBA", funkce: "člen výboru", klub: "KDU-ČSL", osloveni: "Vážený pane poslanče", maily: ["telekyr@psp.cz"] },
      { id: "p7053", jmeno: "MVDr. Ing. Václav Trojan, Ph.D.", funkce: "člen výboru, zpravodaj novely", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["trojanv@psp.cz"] },
      { id: "p6793", jmeno: "Mgr. Renáta Zajíčková", funkce: "členka výboru", klub: "ODS", osloveni: "Vážená paní poslankyně", maily: ["zajickovar@psp.cz"] },
    ],
  },
  {
    id: "jihocesky",
    nazev: "Poslanci za Jihočeský kraj",
    popis: "Kraj našich poboček v Táboře, Jindřichově Hradci a Dačicích.",
    poznamka: "Za Jihočeský kraj byl zvolen i ministr Adam Vojtěch, najdete ho ve skupině Vláda.",
    lide: [
      { id: "p6623", jmeno: "Ing. Ondřej Babka", funkce: "poslanec", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["babkao@psp.cz"] },
      { id: "p6178", jmeno: "Ing. Jan Bartošek, MPA", funkce: "poslanec", klub: "KDU-ČSL", osloveni: "Vážený pane poslanče", maily: ["bartosekj@psp.cz"] },
      { id: "p5379", jmeno: "Ing. Jan Bauer", funkce: "poslanec", klub: "ODS", osloveni: "Vážený pane poslanče", maily: ["bauerj@psp.cz"] },
      { id: "p7013", jmeno: "Ing. arch. Veronika Kovářová", funkce: "poslankyně", klub: "Piráti", osloveni: "Vážená paní poslankyně", maily: ["kovarovave@psp.cz"] },
      { id: "p7016", jmeno: "Ing. Miroslav Krejčí", funkce: "poslanec", klub: "Motoristé", osloveni: "Vážený pane poslanče", maily: ["krejcim@psp.cz"] },
      { id: "p6215", jmeno: "Ing. Roman Kubíček, Ph.D., MBA", funkce: "poslanec", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["kubicekr@psp.cz"] },
      { id: "p7021", jmeno: "JUDr. Martin Kupec, Ph.D.", funkce: "poslanec", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["kupecm@psp.cz"] },
      { id: "p6762", jmeno: "Mgr. Ing. Pavla Pivoňka Vaňková", funkce: "poslankyně", klub: "STAN", osloveni: "Vážená paní poslankyně", maily: ["pivonkap@psp.cz"] },
      { id: "p7052", jmeno: "Mgr. František Talíř", funkce: "poslanec", klub: "KDU-ČSL", osloveni: "Vážený pane poslanče", maily: ["talirf@psp.cz"] },
      { id: "p6240", jmeno: "Ing. Karel Tureček", funkce: "poslanec", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["turecekk@psp.cz"] },
      { id: "p7058", jmeno: "Mgr. Libor Vondráček", funkce: "poslanec", klub: "SPD", osloveni: "Vážený pane poslanče", maily: ["vondracekl@psp.cz"] },
    ],
  },
  {
    id: "vysocina",
    nazev: "Poslanci za Kraj Vysočina",
    popis: "Kraj našich poboček v Havlíčkově Brodě a Moravských Budějovicích.",
    lide: [
      { id: "p6998", jmeno: "Ing. Benjamin Činčila", funkce: "poslanec", klub: "KDU-ČSL", osloveni: "Vážený pane poslanče", maily: ["cincilab@psp.cz"] },
      { id: "p6727", jmeno: "Eva Decroix, Ph.D., MBA, MPA", funkce: "poslankyně", klub: "ODS", osloveni: "Vážená paní poslankyně", maily: ["decroixe@psp.cz"] },
      { id: "p7106", jmeno: "Mgr. Libor Forman", funkce: "poslanec", klub: "Motoristé", osloveni: "Vážený pane poslanče", maily: ["formanl@psp.cz"] },
      { id: "p6508", jmeno: "Radek Koten", funkce: "poslanec", klub: "SPD", osloveni: "Vážený pane poslanče", maily: ["kotenr@psp.cz"] },
      { id: "p7108", jmeno: "Bc. Jiří Kotlík", funkce: "poslanec", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["kotlikj@psp.cz"] },
      { id: "p6475", jmeno: "Ing. Monika Oborná", funkce: "poslankyně", klub: "ANO", osloveni: "Vážená paní poslankyně", maily: ["obornam@psp.cz"] },
      { id: "p7035", jmeno: "Mgr. Barbora Pipášová", funkce: "poslankyně", klub: "Piráti", osloveni: "Vážená paní poslankyně", maily: ["pipasovab@psp.cz"] },
      { id: "p6782", jmeno: "genpor. v. v. Ing. Drahoslav Ryba", funkce: "poslanec", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["rybad@psp.cz"] },
      { id: "p7039", jmeno: "Mgr. Vítězslav Schrek", funkce: "poslanec", klub: "ODS", osloveni: "Vážený pane poslanče", maily: ["schrekv@psp.cz"] },
      { id: "p6789", jmeno: "Ing. Lukáš Vlček", funkce: "poslanec", klub: "STAN", osloveni: "Vážený pane poslanče", maily: ["vlcekl@psp.cz"] },
      { id: "p7060", jmeno: "Ing. Otto Vopěnka", funkce: "poslanec", klub: "ANO", osloveni: "Vážený pane poslanče", maily: ["vopenkao@psp.cz"] },
    ],
  },
];
