"use client";

import { Fragment, useEffect, useState } from "react";
import { platne } from "@/lib/platnost";
import type { Svatky } from "@/lib/pobocky";

// Upravená otevírací doba přes svátky. Po konci dne `svatky.do` (český čas) zmizí.
export default function SvatecniDoba({ svatky, className = "" }: { svatky: Svatky; className?: string }) {
  const [vidim, setVidim] = useState(() => platne(svatky.do));
  useEffect(() => setVidim(platne(svatky.do)), [svatky.do]);
  if (!vidim) return null;
  return (
    <div className={`rounded-xl border border-forest/30 bg-forest/5 px-4 py-3 text-sm ${className}`}>
      <p className="font-semibold text-forest-dark mb-2">{svatky.nadpis}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-ink-soft">
        {svatky.radky.map(([dny, cas]) => (
          <Fragment key={dny}>
            <dt className="whitespace-nowrap">{dny}</dt>
            <dd className={cas === "zavřeno" ? "font-semibold text-ink" : ""}>
              {/* Rozsah času se nikdy nezalomí uprostřed („16:00–19:00“). */}
              {cas.split(" a ").map((usek, i) => (
                <Fragment key={usek}>
                  {i > 0 && " a "}
                  <span className="whitespace-nowrap">{usek}</span>
                </Fragment>
              ))}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
}
