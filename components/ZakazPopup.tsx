"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

// Upozornění na úvodní stránce. Ukáže se jednou za návštěvu, až po věkové
// bráně a volbě cookies, aby se okna nepřekrývala.
const ZAVRENO = "zakaz-popup-zavreno";

function muzeSeUkazat() {
  try {
    return (
      sessionStorage.getItem("age-confirmed") === "1" &&
      localStorage.getItem("krakram_cookie_consent") !== null &&
      sessionStorage.getItem(ZAVRENO) === null
    );
  } catch {
    return false;
  }
}

export default function ZakazPopup() {
  const [vidim, setVidim] = useState(false);

  const zavrit = useCallback(() => {
    try {
      sessionStorage.setItem(ZAVRENO, "1");
    } catch {}
    setVidim(false);
  }, []);

  useEffect(() => {
    const zkus = () => setVidim(muzeSeUkazat());
    zkus();
    window.addEventListener("krakram:brana", zkus);
    return () => window.removeEventListener("krakram:brana", zkus);
  }, []);

  useEffect(() => {
    if (!vidim) return;
    const klavesa = (e: KeyboardEvent) => e.key === "Escape" && zavrit();
    window.addEventListener("keydown", klavesa);
    return () => window.removeEventListener("keydown", klavesa);
  }, [vidim, zavrit]);

  if (!vidim) return null;

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center bg-ink/70 px-4"
      onClick={zavrit}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="zakaz-nadpis"
        onClick={(e) => e.stopPropagation()}
        className="relative bg-cream rounded-2xl shadow-2xl max-w-lg w-full p-7 md:p-10 border-t-8 border-forest"
      >
        <button
          onClick={zavrit}
          aria-label="Zavřít"
          className="absolute top-3 right-4 text-3xl leading-none text-ink-muted hover:text-ink"
        >
          ×
        </button>
        <p className="text-sm uppercase tracking-widest font-bold text-forest-dark mb-3">
          Důležité upozornění
        </p>
        <h2 id="zakaz-nadpis" className="text-2xl md:text-3xl font-bold text-ink leading-tight mb-4">
          Hrozí zákaz kratomu v České republice
        </h2>
        <p className="text-ink-soft text-base md:text-lg leading-relaxed mb-7">
          Ministerstvo zdravotnictví navrhlo krok, který by legální prodej kratomu zastavil
          až na dva roky. Přečtěte si, co se děje a jak se můžete slušně ozvat poslancům.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/hrozi-zakaz-kratomu"
            onClick={zavrit}
            className="flex-1 inline-flex items-center justify-center bg-forest text-cream font-semibold py-3.5 px-5 rounded-full hover:bg-forest-light transition-colors text-center"
          >
            Zjistit více a jak pomoci
          </Link>
          <button
            onClick={zavrit}
            className="inline-flex items-center justify-center border-2 border-forest text-forest-dark font-semibold py-3.5 px-6 rounded-full hover:bg-forest/10 transition-colors"
          >
            Zavřít
          </button>
        </div>
      </div>
    </div>
  );
}
