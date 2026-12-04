"use client";

import { useEffect, useMemo, useState } from "react";
import { SKUPINY, type Adresat } from "@/lib/vyzva";

const PREDMET_VYCHOZI = "Moje zkušenost s kratomem a připravovaný zákaz";
const MIN_ZNAKU = 15;
const MAX_ZNAKU = 700;

// Hlavní část e-mailu si každý píše sám. Připravený je jen krátký úvod a závěr
// a ty se losují: každý návštěvník začíná jinde a u každého adresáta se posouvají,
// takže neodcházejí stejné e-maily.
const UVODY = [
  "obracím se na Vás kvůli návrhu přeřadit kratom nařízením vlády mezi zařazené psychoaktivní látky. Legální prodej by se tím zastavil až na dva roky. Dovolte mi popsat vlastní zkušenost.",
  "píšu Vám jako dospělý člověk, který kratom kupuje legálně v povolené prodejně. Z médií vím, že se zvažuje jeho přeřazení mezi zařazené psychoaktivní látky. Chci Vám k tomu napsat svůj pohled.",
  "dovoluji si Vám napsat k situaci kolem kratomu. Podle zpráv z médií se zvažuje jeho přeřazení mezi zařazené psychoaktivní látky, což by znamenalo zastavení legálního prodeje. Týká se mě to osobně.",
  "prosím Vás o chvíli času. Zvažuje se, že kratom bude nařízením vlády přeřazen mezi zařazené psychoaktivní látky a jeho legální prodej se až na dva roky zastaví. Chci Vám napsat, co by to znamenalo pro mě.",
  "ozývám se Vám kvůli kratomu. Podle zpráv z médií hrozí, že jeho legální prodej bude nařízením vlády až na dva roky zastaven. Níže popisuji, jak se mě to týká.",
  "píšu Vám poprvé a kvůli jediné věci. Zvažuje se přeřazení kratomu mezi zařazené psychoaktivní látky, tedy zastavení jeho legálního prodeje. Chci Vám proto popsat zkušenost člověka, kterého se to týká.",
];

const ZAVERY = [
  "Prosím Vás o podporu řešení, které zachová regulovaný prodej kratomu dospělým. Děkuji Vám za čas.",
  "Zdvořile Vás žádám, aby se o kratomu rozhodovalo v řádném legislativním procesu, ve kterém je čas na odbornou debatu. Sněmovna už projednává novelu, která pravidla prodeje zpřísňuje (sněmovní tisk 321). Děkuji Vám.",
  "Věřím, že přísná pravidla prodeje jsou lepší cesta než zákaz. Prosím, vezměte při rozhodování v úvahu i zkušenosti lidí, kterých se to týká. Děkuji Vám za čas.",
  "Prosím, podpořte regulaci místo zákazu. Děkuji, že zkušenosti běžných lidí berete v úvahu.",
  "Prosím Vás, aby legální a kontrolovaný prodej dospělým zůstal zachován. Děkuji Vám za přečtení.",
];

const VSICHNI: Adresat[] = SKUPINY.flatMap((s) => s.lide);

const pole =
  "w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-ink text-base leading-relaxed focus:border-forest-dark focus:outline-none";
const tlacitko =
  "inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold transition-colors";
const mensi =
  "inline-flex items-center justify-center rounded-full border-2 border-forest text-forest-dark px-4 py-2 text-sm font-semibold hover:bg-forest/10 transition-colors";
const krok = "text-sm uppercase tracking-widest font-bold text-red-700 mb-2";
const nadpis = "text-2xl md:text-3xl font-bold text-ink mb-4";

async function zkopiruj(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* záložní cesta níže */
  }
  try {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(t);
    return ok;
  } catch {
    return false;
  }
}

// Anonymní počítadlo: kliknutí na „Otevřít v mém e-mailu“ se zapíše do Vercel Web Analytics
// jako zobrazení pomyslné stránky /vyzva/email-otevren/<skupina>. Neposílá se text e-mailu,
// jméno ani konkrétní adresát, jen skupina (vláda, výbor, kraj).
function zapocitejOtevreni(skupina: string) {
  try {
    const va = (window as unknown as { va?: (udalost: string, data?: unknown) => void }).va;
    const cesta = `/vyzva/email-otevren/${skupina}`;
    va?.("pageview", { route: "/vyzva/email-otevren/[skupina]", path: cesta });
  } catch {
    /* měření nesmí nikdy rozbít odeslání */
  }
}

function veta(t: string): string {
  const x = t.trim().replace(/\s+/g, " ");
  if (!x) return "";
  return /[.!?…]$/.test(x) ? x : `${x}.`;
}

export default function Vyzva() {
  const [vybrani, setVybrani] = useState<string[]>([]);
  const [kdo, setKdo] = useState("");
  const [proc, setProc] = useState("");
  const [dopad, setDopad] = useState("");
  const [jmeno, setJmeno] = useState("");
  const [obec, setObec] = useState("");
  const [predmet, setPredmet] = useState(PREDMET_VYCHOZI);
  const [aktId, setAktId] = useState<string | null>(null);
  const [upravy, setUpravy] = useState<Record<string, string>>({});
  const [jinak, setJinak] = useState<Record<string, number>>({});
  const [otevrene, setOtevrene] = useState<string[]>([]);
  const [zkopirovano, setZkopirovano] = useState<string | null>(null);
  const [posun, setPosun] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    setPosun([Math.floor(Math.random() * UVODY.length), Math.floor(Math.random() * ZAVERY.length)]);
  }, []);

  const fronta = useMemo(() => VSICHNI.filter((a) => vybrani.includes(a.id)), [vybrani]);
  const akt: Adresat | undefined =
    fronta.find((a) => a.id === aktId) ?? fronta.find((a) => !otevrene.includes(a.id)) ?? fronta[0];
  const poradi = akt ? fronta.indexOf(akt) : 0;
  const dalsi = akt ? fronta.slice(poradi + 1).find((a) => !otevrene.includes(a.id)) : undefined;

  const pribehOk = proc.trim().length >= MIN_ZNAKU && dopad.trim().length >= MIN_ZNAKU;
  const podpisOk = jmeno.trim().length >= 3 && obec.trim().length >= 2;
  const pripraveno = pribehOk && podpisOk;

  function prepni(id: string) {
    setVybrani((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  }

  function prepniSkupinu(ids: string[]) {
    setVybrani((v) => {
      const vsichni = ids.every((id) => v.includes(id));
      return vsichni ? v.filter((x) => !ids.includes(x)) : Array.from(new Set([...v, ...ids]));
    });
  }

  // Návrh e-mailu: oslovení + vylosovaný úvod + vlastní příběh + vylosovaný závěr + podpis.
  function navrh(a: Adresat, i: number): string {
    const n = i + (jinak[a.id] ?? 0);
    const uvod = UVODY[(posun[0] + n) % UVODY.length];
    const zaver = ZAVERY[(posun[1] + n * 2) % ZAVERY.length];
    const pribeh = [[veta(kdo), veta(proc)].filter(Boolean).join(" "), veta(dopad)].filter(Boolean).join("\n\n");
    return `${a.osloveni},\n\n${uvod}\n\n${pribeh}\n\n${zaver}\n\nS pozdravem\n${jmeno.trim()}\n${obec.trim()}`;
  }

  const text = akt ? upravy[akt.id] ?? navrh(akt, poradi) : "";
  const upraveno = akt ? upravy[akt.id] !== undefined : false;
  const predmetText = predmet.trim() || PREDMET_VYCHOZI;

  async function kopie(klic: string, co: string) {
    if (await zkopiruj(co)) {
      setZkopirovano(klic);
      setTimeout(() => setZkopirovano((k) => (k === klic ? null : k)), 1800);
    }
  }

  return (
    <div>
      {/* KROK 1 */}
      <section className="mb-16" aria-labelledby="krok1">
        <p className={krok}>Krok 1 ze 3</p>
        <h2 id="krok1" className={nadpis}>
          Vyberte, komu napíšete
        </h2>
        <p className="text-ink-soft leading-relaxed mb-6">
          Zaškrtněte jednoho nebo více lidí. Každému půjde samostatný e-mail s vlastním
          oslovením a jinou formulací. Lepší je napsat pár lidem pořádně než všem narychlo.
        </p>

        <div className="space-y-4">
          {SKUPINY.map((s, i) => {
            const ids = s.lide.map((a) => a.id);
            const pocet = ids.filter((id) => vybrani.includes(id)).length;
            return (
              <details
                key={s.id}
                open={i === 0}
                className="group rounded-2xl border-2 border-border bg-white open:border-forest"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 md:px-6 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-lg font-bold text-ink">{s.nazev}</span>
                    <span className="block text-sm text-ink-muted">
                      {s.lide.length} {s.lide.length < 5 ? "lidé" : "lidí"}
                      {pocet > 0 ? ` · vybráno ${pocet}` : ""}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-2xl leading-none text-forest-dark transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="border-t border-border px-5 py-5 md:px-6">
                  <p className="text-ink-soft leading-relaxed mb-3">{s.popis}</p>
                  {s.poznamka && <p className="text-sm text-ink-muted mb-3">{s.poznamka}</p>}
                  <button type="button" className={`${mensi} mb-4`} onClick={() => prepniSkupinu(ids)}>
                    {pocet === ids.length ? "Zrušit výběr skupiny" : "Vybrat celou skupinu"}
                  </button>
                  <ul className="divide-y divide-border">
                    {s.lide.map((a) => {
                      const zvoleno = vybrani.includes(a.id);
                      return (
                        <li key={a.id}>
                          <label
                            className={`flex cursor-pointer items-start gap-4 rounded-lg px-2 py-3 ${
                              zvoleno ? "bg-green-bg/40" : "hover:bg-cream"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={zvoleno}
                              onChange={() => prepni(a.id)}
                              className="mt-1 h-5 w-5 shrink-0 accent-[#2D6B62]"
                            />
                            <span className="min-w-0">
                              <span className="block font-semibold text-ink">
                                {a.jmeno}
                                {otevrene.includes(a.id) && (
                                  <span className="ml-2 text-sm font-semibold text-forest-dark">✓ e-mail připraven</span>
                                )}
                              </span>
                              <span className="block text-sm text-ink-muted">
                                {[a.funkce, a.klub].filter(Boolean).join(" · ")}
                              </span>
                              <span className="block break-all text-sm text-forest-dark">
                                {a.maily.join(", ")}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {/* KROK 2 */}
      <section id="text" className="mb-16 scroll-mt-28" aria-labelledby="krok2">
        <p className={krok}>Krok 2 ze 3</p>
        <h2 id="krok2" className={nadpis}>
          Napište svůj příběh
        </h2>
        <p className="text-ink-soft leading-relaxed mb-6">
          Tohle je nejdůležitější část a nikdo ji za vás nenapíše. Stačí pár vět vlastními
          slovy, klidně úplně obyčejně.
        </p>

        <div className="space-y-5 rounded-2xl border-2 border-forest bg-white p-5 md:p-6">
          <div>
            <label htmlFor="kdo" className="mb-2 block font-semibold text-ink">
              Kdo jste? <span className="font-normal text-ink-muted">(nepovinné)</span>
            </label>
            <input
              id="kdo"
              type="text"
              maxLength={200}
              value={kdo}
              onChange={(e) => setKdo(e.target.value)}
              placeholder="Např. Je mi 52 let a pracuji jako zedník."
              className={pole}
            />
          </div>
          <div>
            <label htmlFor="proc" className="mb-2 block font-semibold text-ink">
              Proč a jak dlouho kratom užíváte?
            </label>
            <textarea
              id="proc"
              rows={3}
              maxLength={MAX_ZNAKU}
              value={proc}
              onChange={(e) => setProc(e.target.value)}
              placeholder="Např. Kratom užívám čtyři roky, pomáhá mi zvládat bolesti kloubů po směně."
              className={pole}
            />
          </div>
          <div>
            <label htmlFor="dopad" className="mb-2 block font-semibold text-ink">
              Co by pro vás zákaz znamenal?
            </label>
            <textarea
              id="dopad"
              rows={3}
              maxLength={MAX_ZNAKU}
              value={dopad}
              onChange={(e) => setDopad(e.target.value)}
              placeholder="Např. Nevím, čím bych ho nahradil. Na černém trhu bych nevěděl, co kupuji."
              className={pole}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="jmeno" className="mb-2 block font-semibold text-ink">
              Jméno a příjmení
            </label>
            <input
              id="jmeno"
              type="text"
              autoComplete="name"
              value={jmeno}
              onChange={(e) => setJmeno(e.target.value)}
              placeholder="Např. Jana Nováková"
              className={pole}
            />
          </div>
          <div>
            <label htmlFor="obec" className="mb-2 block font-semibold text-ink">
              Obec
            </label>
            <input
              id="obec"
              type="text"
              autoComplete="address-level2"
              value={obec}
              onChange={(e) => setObec(e.target.value)}
              placeholder="Např. Tábor"
              className={pole}
            />
          </div>
        </div>
      </section>

      {/* KROK 3 */}
      <section id="odeslani" className="mb-16 scroll-mt-28" aria-labelledby="krok3">
        <p className={krok}>Krok 3 ze 3</p>
        <h2 id="krok3" className={nadpis}>
          Upravte návrh a odešlete ze své schránky
        </h2>

        {!akt ? (
          <p className="rounded-2xl border-2 border-dashed border-border bg-white/60 p-6 text-ink-muted">
            Zatím nemáte nikoho vybraného. Vraťte se ke kroku 1 a zaškrtněte adresáty.
          </p>
        ) : !pripraveno ? (
          <p className="rounded-2xl border-2 border-red-700 bg-white p-5 font-semibold text-red-700">
            {!pribehOk
              ? "Nejdřív v kroku 2 odpovězte vlastními slovy na obě otázky. Bez vašeho příběhu e-mail nepřipravíme."
              : "Doplňte v kroku 2 jméno a obec. Anonymní e-maily se nečtou."}
          </p>
        ) : (
          <div className="rounded-2xl border-2 border-forest bg-white p-5 md:p-6">
            {fronta.length > 1 && (
              <>
                <p className="mb-2 text-sm font-semibold text-ink-muted">
                  E-mail {poradi + 1} z {fronta.length}
                </p>
                <div className="mb-4 flex flex-wrap gap-2">
                  {fronta.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setAktId(a.id)}
                      className={`rounded-full border px-3 py-1 text-sm ${
                        a.id === akt.id
                          ? "border-forest-dark bg-forest-dark text-cream"
                          : "border-border bg-cream text-ink-soft hover:border-forest"
                      }`}
                    >
                      {otevrene.includes(a.id) ? "✓ " : ""}
                      {a.jmeno.replace(/^(?:[\p{L}.]+\.\s+|et\s+)+/u, "").split(",")[0]}
                    </button>
                  ))}
                </div>
              </>
            )}

            <h3 className="text-xl font-bold text-ink">E-mail pro: {akt.jmeno}</h3>
            <p className="mb-4 break-all text-sm text-ink-muted">{akt.maily.join(", ")}</p>

            <p className="mb-5 rounded-xl border-l-4 border-red-700 bg-cream p-4 font-semibold leading-relaxed text-ink">
              Níže je návrh složený z vašeho příběhu. Přepište si ho podle sebe. Úvod a závěr
              se u každého e-mailu losují, jednotlivé věty se ale mohou opakovat. Stejný text
              od mnoha lidí se pozná a má menší váhu. Nejvíc platí e-mail napsaný vašimi slovy.
            </p>

            <label htmlFor="predmet" className="mb-2 block font-semibold text-ink">
              Předmět
            </label>
            <input
              id="predmet"
              type="text"
              maxLength={120}
              value={predmet}
              onChange={(e) => setPredmet(e.target.value)}
              className={`${pole} mb-4`}
            />

            <label htmlFor="navrh" className="mb-2 block font-semibold text-ink">
              Návrh e-mailu <span className="font-normal text-ink-muted">(upravte podle sebe)</span>
            </label>
            <textarea
              id="navrh"
              rows={14}
              maxLength={4000}
              value={text}
              onChange={(e) => setUpravy((u) => ({ ...u, [akt.id]: e.target.value }))}
              className={pole}
            />

            <button
              type="button"
              className={`${mensi} mt-3`}
              onClick={() => {
                setUpravy((u) => {
                  const { [akt.id]: _zahodit, ...zbytek } = u;
                  return zbytek;
                });
                setJinak((j) => ({ ...j, [akt.id]: (j[akt.id] ?? 0) + 1 }));
              }}
            >
              {upraveno ? "Zahodit úpravy a zkusit jinou formulaci" : "Zkusit jinou formulaci"}
            </button>

            <a
              href={`mailto:${akt.maily.join(",")}?subject=${encodeURIComponent(predmetText)}&body=${encodeURIComponent(text)}`}
              onClick={() => {
                if (!otevrene.includes(akt.id)) {
                  zapocitejOtevreni(SKUPINY.find((s) => s.lide.some((a) => a.id === akt.id))?.id ?? "jine");
                  setOtevrene((o) => [...o, akt.id]);
                }
              }}
              className={`${tlacitko} mt-4 w-full bg-red-700 text-lg text-white hover:bg-red-800`}
            >
              Otevřít v mém e-mailu
            </a>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button type="button" className={mensi} onClick={() => kopie("text", text)}>
                {zkopirovano === "text" ? "Zkopírováno" : "Zkopírovat text"}
              </button>
              <button type="button" className={mensi} onClick={() => kopie("adresy", akt.maily.join(", "))}>
                {zkopirovano === "adresy" ? "Zkopírováno" : akt.maily.length > 1 ? "Zkopírovat adresy" : "Zkopírovat adresu"}
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              Tlačítko otevře hotový e-mail ve vaší poštovní aplikaci, odeslat ho musíte sami.
              Pokud se nic neotevře (třeba čtete poštu jen v prohlížeči na Seznamu nebo
              Gmailu), zkopírujte text a adresu a vložte je do nové zprávy. Raději píšete
              úplně po svém?{" "}
              <a
                href={`mailto:${akt.maily.join(",")}?subject=${encodeURIComponent(predmetText)}`}
                className="font-semibold text-forest-dark underline underline-offset-2"
              >
                Otevřít prázdný e-mail
              </a>
              .
            </p>

            {otevrene.includes(akt.id) && (
              <div className="mt-5 rounded-xl border-2 border-forest bg-cream p-4">
                {dalsi ? (
                  <>
                    <p className="mb-3 text-ink-soft">
                      Až e-mail odešlete, vraťte se sem. Váš příběh zůstane, oslovení a
                      formulace budou jiné.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAktId(dalsi.id);
                        document.getElementById("krok3")?.scrollIntoView({ block: "start" });
                      }}
                      className={`${tlacitko} bg-forest-dark text-cream hover:bg-forest`}
                    >
                      Další e-mail: {dalsi.jmeno}
                    </button>
                  </>
                ) : fronta.every((a) => otevrene.includes(a.id)) ? (
                  <p className="font-semibold text-ink">
                    Hotovo, připravili jste e-mail všem vybraným ({fronta.length}). Nezapomeňte
                    je ve své poště odeslat. Děkujeme.
                  </p>
                ) : (
                  <p className="text-ink-soft">
                    E-mail je připravený. Zbývající adresáty najdete v přehledu nahoře.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Spodní lišta s výběrem */}
      {vybrani.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-forest-dark bg-cream/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <p className="font-semibold text-ink">Vybráno: {vybrani.length}</p>
            <div className="flex gap-2">
              <button type="button" className={mensi} onClick={() => setVybrani([])}>
                Zrušit
              </button>
              <a
                href={pripraveno ? "#odeslani" : "#text"}
                className="inline-flex items-center justify-center rounded-full bg-forest-dark px-5 py-2 text-sm font-semibold text-cream hover:bg-forest"
              >
                {pripraveno ? "K e-mailu" : "Napsat příběh"}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
