"use client";

import Image from "next/image";
import { useState } from "react";
import { nahled } from "@/lib/obchod/produkty";

// Obrázky na detailu produktu: první je náhled, další jsou skutečné fotky
// zboží nebo balení. Přepíná se náhledy dole.
export default function Galerie({
  foto,
  fotky,
  nazev,
  znacka,
}: {
  foto: string;
  fotky: string[];
  nazev: string;
  znacka: string;
}) {
  const vse = [foto, ...fotky];
  const [i, setI] = useState(0);
  const skutecna = i > 0;

  return (
    <>
      {skutecna ? (
        // skutečná fotka (vyříznutá z pozadí): stojí klidně, bez vznášení
        <Image
          unoptimized
          key={vse[i]}
          src={vse[i]}
          alt={`${nazev} – další obrázek ${i}`}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain p-10 pb-28 drop-shadow-[0_30px_25px_rgba(0,0,0,0.3)] md:p-16 md:pb-32"
        />
      ) : (
        <Image
          unoptimized
          src={foto}
          alt={`${nazev} – ${znacka}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="animate-vznaset object-contain p-10 pb-28 drop-shadow-[0_40px_35px_rgba(0,0,0,0.35)] motion-reduce:animate-none md:p-16 md:pb-32"
        />
      )}
      <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2 px-4 md:bottom-6">
        {vse.map((src, n) => (
          <button
            key={src}
            type="button"
            onClick={() => setI(n)}
            aria-pressed={n === i}
            aria-label={n === 0 ? "Náhled produktu" : `Další obrázek ${n}`}
            className={`relative h-16 w-16 overflow-hidden rounded-2xl border-2 bg-cream/90 transition-transform hover:scale-105 md:h-20 md:w-20 ${
              n === i ? "border-pine" : "border-white/70"
            }`}
          >
            <Image
              unoptimized
              src={nahled(src)}
              alt=""
              fill
              sizes="80px"
              className="object-contain p-1.5"
            />
          </button>
        ))}
      </div>
    </>
  );
}
