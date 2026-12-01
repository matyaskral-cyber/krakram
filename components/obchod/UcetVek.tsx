"use client";

import { useEffect, useState } from "react";
import OvereniVeku, { type StavVeku } from "./OvereniVeku";

// Ověření věku předem, přímo na stránce účtu. Výsledek se uloží k účtu,
// takže v pokladně už se na nic neptá, ani na jiném zařízení.
export default function UcetVek() {
  const [vek, setVek] = useState<StavVeku | null>(null);
  useEffect(() => {
    fetch("/api/obchod/vek")
      .then((r) => r.json())
      .then(setVek)
      .catch(() => setVek({ overeno: false, ukazka: false }));
  }, []);
  // Když služba není zapojená, není co nabízet.
  if (vek && !vek.overeno && !vek.klic && !vek.ukazka)
    return <p className="!text-base text-ink-soft">Ověření věku teď není dostupné.</p>;
  return <OvereniVeku stav={vek} zmen={setVek} zbozi={["Zboží označené 18+"]} naProdejne={false} />;
}
