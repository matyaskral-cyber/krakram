"use client";

import { useEffect, useState } from "react";
import { platne } from "@/lib/platnost";
import { SVATKY_DO } from "@/lib/pobocky";

// Horní proužek o vánoční otevírací době. Po konci dne SVATKY_DO sám zmizí.
export default function SvatecniPruh() {
  const [vidim, setVidim] = useState(() => platne(SVATKY_DO));
  useEffect(() => setVidim(platne(SVATKY_DO)), []);
  if (!vidim) return null;
  return (
    <div className="bg-forest-dark text-cream text-center text-sm font-semibold py-2.5 px-4">
      Vánoční otevírací doba poboček.&nbsp;
      <a href="/#pobocky" className="underline underline-offset-2 opacity-80 hover:opacity-100">
        Zobrazit
      </a>
    </div>
  );
}
