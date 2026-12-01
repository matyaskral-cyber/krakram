"use client";

import { useEffect, useRef, useState } from "react";
import Navrh from "./Navrh";

const KLIC = process.env.NEXT_PUBLIC_ZASILKOVNA_KLIC;
const SKRIPT = "https://widget.packeta.com/v6/www/js/library.js";

type Bod = { id: string | number; name?: string; city?: string; street?: string; zip?: string };
type Okno = Window & {
  Packeta?: {
    Widget: {
      pick: (klic: string, zpet: (bod: Bod | null) => void, volby: object) => void;
    };
  };
};

function nactiSkript() {
  return new Promise<void>((hotovo, chyba) => {
    if ((window as Okno).Packeta) return hotovo();
    const s = document.createElement("script");
    s.src = SKRIPT;
    s.onload = () => hotovo();
    s.onerror = () => chyba(new Error("mapa Zásilkovny se nenačetla"));
    document.head.appendChild(s);
  });
}

// Výběr výdejního místa. S klíčem Zásilkovny se otevře jejich mapa a vrátí
// přesné místo i s jeho číslem. Bez klíče (v návrhu) se místo jen napíše.
export default function VyberVydejny({
  misto,
  zmen,
  trida,
  otevrit = 0,
}: {
  misto: string;
  zmen: (misto: string) => void;
  trida: string;
  // zvýší se pokaždé, když zákazník klikne na dopravu Zásilkovnou:
  // mapa se pak otevře sama, pokud ještě nemá vybráno
  otevrit?: number;
}) {
  const [chyba, setChyba] = useState(false);
  const otevriRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (otevrit > 0 && !misto) otevriRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otevrit]);

  if (!KLIC)
    return (
      <div className="mt-3">
        <input
          className={trida}
          placeholder="Výdejní místo: město a ulice"
          value={misto}
          onChange={(e) => zmen(e.target.value)}
          maxLength={120}
          required
        />
        <Navrh className="mt-2">
          v ostrém provozu se tu vybírá na mapě Zásilkovny.
        </Navrh>
      </div>
    );

  const otevri = async () => {
    setChyba(false);
    try {
      await nactiSkript();
      (window as Okno).Packeta!.Widget.pick(
        KLIC,
        (bod) => {
          if (!bod) return;
          const adresa = [bod.street, [bod.zip, bod.city].filter(Boolean).join(" ")]
            .filter(Boolean)
            .join(", ");
          zmen(`${bod.name ?? adresa} (č. ${bod.id})`.slice(0, 120));
        },
        { language: "cs", country: "cz" },
      );
    } catch {
      setChyba(true);
    }
  };

  otevriRef.current = otevri;

  return (
    <div className="mt-3">
      {misto && <p className="mb-2 !text-base font-bold">{misto}</p>}
      <button
        type="button"
        onClick={otevri}
        className="rounded-full border border-ink/25 px-5 py-3 text-base font-bold transition-colors hover:bg-pine hover:text-cream"
      >
        {misto ? "Vybrat jiné místo" : "Vybrat výdejní místo na mapě"}
      </button>
      {chyba && (
        <p className="mt-2 !text-sm font-bold text-[#8A2A12]">
          Mapa se nenačetla. Zkuste to prosím znovu.
        </p>
      )}
    </div>
  );
}
