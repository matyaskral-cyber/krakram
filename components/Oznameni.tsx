"use client";

import { useEffect, useState } from "react";
import { platne } from "@/lib/platnost";

// Dočasné upozornění u pobočky. Po konci dne `platiDo` (český čas) zmizí.

export default function Oznameni({ text, platiDo, className = "" }: { text: string; platiDo: string; className?: string }) {
  const [vidim, setVidim] = useState(() => platne(platiDo));
  useEffect(() => setVidim(platne(platiDo)), [platiDo]);
  if (!vidim) return null;
  return (
    <div role="status" className={`flex items-start gap-2 rounded-xl border border-amber-400/60 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 ${className}`}>
      <span aria-hidden="true">⚠</span>
      <span>{text}</span>
    </div>
  );
}
