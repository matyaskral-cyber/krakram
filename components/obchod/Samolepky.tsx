// Samolepky na věrnostní kartičku. Každá je malý obrázek s bílým okrajem,
// jako vyříznutá nálepka. Kreslí se do čtverce 100 × 100.

import type { SamolepkaId } from "@/lib/obchod/vernost";

const OKRAJ = { stroke: "#fff", strokeWidth: 9, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };

const TVARY: Record<SamolepkaId, React.ReactNode> = {
  list: (
    <g {...OKRAJ}>
      <path d="M50 92 C50 60 50 40 50 20" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      <path d="M50 14 C80 22 88 56 50 88 C12 56 20 22 50 14 Z" fill="#4E9A5B" />
      <path d="M50 22 V84 M50 44 L66 34 M50 44 L34 34 M50 60 L68 50 M50 60 L32 50" fill="none" stroke="#1F4A46" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  tresen: (
    <g {...OKRAJ}>
      <path d="M36 62 C36 36 52 22 66 12 M66 66 C68 44 68 28 66 12" fill="none" stroke="#1F4A46" strokeWidth="5" strokeLinecap="round" />
      <path d="M66 12 C76 2 92 4 94 8 C92 20 78 24 66 12 Z" fill="#4E9A5B" />
      <circle cx="34" cy="68" r="20" fill="#B3122E" />
      <circle cx="68" cy="72" r="19" fill="#D81E3F" />
      <ellipse cx="27" cy="60" rx="5" ry="3" fill="#fff" opacity=".5" transform="rotate(-35 27 60)" stroke="none" />
    </g>
  ),
  pomeranc: (
    <g {...OKRAJ}>
      <circle cx="50" cy="50" r="38" fill="#F28C1B" />
      <circle cx="50" cy="50" r="30" fill="#FFE2B0" stroke="none" />
      {[0, 60, 120, 180, 240, 300].map((u) => (
        <path key={u} d="M50 50 L50 24 A26 26 0 0 1 72.5 37 Z" fill="#F9A021" stroke="none" transform={`rotate(${u} 50 50)`} />
      ))}
    </g>
  ),
  mesic: (
    <g {...OKRAJ}>
      <path d="M66 12 A40 40 0 1 0 88 62 A32 32 0 0 1 66 12 Z" fill="#F1E3B4" />
      <circle cx="40" cy="48" r="5" fill="#DCCB93" stroke="none" />
      <circle cx="52" cy="70" r="7" fill="#DCCB93" stroke="none" />
    </g>
  ),
  hvezda: (
    <g {...OKRAJ}>
      <path d="M50 8 L61 38 L93 39 L67 58 L77 90 L50 71 L23 90 L33 58 L7 39 L39 38 Z" fill="#F5C518" />
    </g>
  ),
  srdce: (
    <g {...OKRAJ}>
      <path d="M50 88 C10 60 8 32 28 20 C40 13 50 24 50 32 C50 24 60 13 72 20 C92 32 90 60 50 88 Z" fill="#E0566F" />
    </g>
  ),
  blesk: (
    <g {...OKRAJ}>
      <path d="M58 6 L22 56 H46 L38 94 L78 40 H54 Z" fill="#F7A531" />
    </g>
  ),
  smajlik: (
    <g {...OKRAJ}>
      <circle cx="50" cy="50" r="38" fill="#B4D777" />
      <circle cx="37" cy="42" r="5" fill="#1F4A46" stroke="none" />
      <circle cx="63" cy="42" r="5" fill="#1F4A46" stroke="none" />
      <path d="M32 58 C40 72 60 72 68 58" fill="none" stroke="#1F4A46" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  kaktus: (
    <g {...OKRAJ}>
      <path d="M40 92 V34 A10 10 0 0 1 60 34 V92 Z" fill="#5DAA4F" />
      <path d="M40 66 H30 A9 9 0 0 1 21 57 V46 M60 56 H70 A9 9 0 0 0 79 47 V38" fill="none" stroke="#5DAA4F" strokeWidth="11" strokeLinecap="round" />
      <path d="M40 66 H30 A9 9 0 0 1 21 57 V46 M60 56 H70 A9 9 0 0 0 79 47 V38" fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="round" opacity="0" />
      <circle cx="50" cy="24" r="6" fill="#E0566F" />
    </g>
  ),
  slunce: (
    <g {...OKRAJ}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((u) => (
        <path key={u} d="M50 6 L57 24 H43 Z" fill="#F7A531" transform={`rotate(${u} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="24" fill="#F5C518" />
    </g>
  ),
};

export default function Samolepka({ typ, className = "" }: { typ: SamolepkaId; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {TVARY[typ]}
    </svg>
  );
}
