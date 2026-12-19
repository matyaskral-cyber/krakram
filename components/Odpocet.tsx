"use client";

import { useEffect, useState } from "react";

// Odpočet do zákazu prodeje kratomu (vláda 14. 12. 2026, účinnost od 1. 7. 2027).
// Text je záměrně jen informační (bez výzvy k nákupu): reklama na PML je mimo
// prodejnu zakázaná (zákon 40/1995 Sb., § 3b).
const KONEC = Date.UTC(2027, 5, 30, 22, 0, 0); // 1. 7. 2027 0:00 českého (letního) času
const ZDROJ =
  "https://vlada.gov.cz/cz/media-centrum/aktualne/vlada-se-zabyvala-rozsahlym-kybernetickym-utokem-na-statni-systemy-a-schvalila-zakaz-prodeje-kratomu-230654/";

function tvar(n: number, [jeden, dva, pet]: [string, string, string]) {
  if (n === 1) return jeden;
  if (n >= 2 && n <= 4) return dva;
  return pet;
}

function zbyva(ted: number) {
  const s = Math.max(0, Math.floor((KONEC - ted) / 1000));
  return { dny: Math.floor(s / 86400), hodiny: Math.floor((s % 86400) / 3600), minuty: Math.floor((s % 3600) / 60), sekundy: s % 60, konec: s === 0 };
}

export default function Odpocet() {
  // Na serveru se čas nezná (stránka je vygenerovaná dopředu) → čísla až v prohlížeči.
  const [ted, setTed] = useState<number | null>(null);
  useEffect(() => {
    setTed(Date.now());
    const t = setInterval(() => setTed(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const z = ted === null ? null : zbyva(ted);
  const dlazdice: [number | undefined, [string, string, string]][] = [
    [z?.dny, ["den", "dny", "dní"]],
    [z?.hodiny, ["hodina", "hodiny", "hodin"]],
    [z?.minuty, ["minuta", "minuty", "minut"]],
    [z?.sekundy, ["sekunda", "sekundy", "sekund"]],
  ];

  return (
    <div className="max-w-3xl mx-auto text-center">
      <p className="section-subtitle mb-3">Zákaz prodeje kratomu</p>
      {z?.konec ? (
        <p className="text-2xl md:text-3xl font-bold text-ink">Od 1. 7. 2027 je prodej kratomu v Česku zakázaný.</p>
      ) : (
        <>
          <p className="text-2xl md:text-3xl font-bold text-ink mb-8">
            Prodej kratomu v&nbsp;Česku končí 1.&nbsp;7.&nbsp;2027. Zbývá:
          </p>
          <div className="grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off">
            {dlazdice.map(([n, slova], i) => (
              <div key={i} className="rounded-2xl border border-forest/25 bg-white/70 py-4 sm:py-6">
                <p className="text-3xl sm:text-5xl md:text-6xl font-bold text-forest tabular-nums leading-none">
                  {n === undefined ? "–" : i === 0 ? n : String(n).padStart(2, "0")}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-ink-muted">{n === undefined ? slova[2] : tvar(n, slova)}</p>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="mt-6 text-sm text-ink-muted">
        Vláda zákaz schválila 14.&nbsp;12.&nbsp;2026.{" "}
        <a href={ZDROJ} target="_blank" rel="noopener noreferrer" className="text-forest font-semibold underline underline-offset-2">
          Zpráva vlády
        </a>
      </p>
    </div>
  );
}
