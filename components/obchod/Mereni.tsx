"use client";

// Posílá na server zobrazení stránek a události nákupu (měření návštěvnosti).
// Nic neukládá do prohlížeče: „vstup“ je jen první stránka po načtení webu.

import { usePathname } from "next/navigation";
import { useEffect } from "react";

let prvni = true;

function posli(data: Record<string, unknown>) {
  try {
    const telo = JSON.stringify(data);
    if (!navigator.sendBeacon?.("/api/obchod/mereni", telo))
      void fetch("/api/obchod/mereni", { method: "POST", body: telo, keepalive: true });
  } catch {
    // měření nesmí nic rozbít
  }
}

export function udalost(nazev: "kosik") {
  posli({ udalost: nazev });
}

export default function Mereni() {
  const cesta = usePathname();
  useEffect(() => {
    if (!cesta || cesta.startsWith("/obchod/sprava")) return;
    const vstup = prvni;
    prvni = false;
    posli(
      vstup
        ? { cesta, vstup, hledani: location.search, ref: document.referrer }
        : { cesta },
    );
  }, [cesta]);
  return null;
}
