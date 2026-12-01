"use client";

import { useRef, useState } from "react";
import {
  BARVY,
  KC_ZA_BOD,
  MAX_SAMOLEPEK,
  SAMOLEPKA_OD_KC,
  SAMOLEPKY,
  UROVNE,
  uroven,
  VZORY,
  type Nalepena,
  type VzhledKarty,
} from "@/lib/obchod/vernost";
import { ZNACKA } from "@/lib/obchod/znacka";
import Samolepka from "./Samolepky";

// Vzor na pozadí karty, kreslený barvou zvýraznění.
function Vzor({ id, barva }: { id: string; barva: string }) {
  if (id === "ciste") return null;
  const spolecne = { className: "absolute inset-0 h-full w-full", "aria-hidden": true } as const;
  if (id === "vlny")
    return (
      <svg {...spolecne} viewBox="0 0 400 250" preserveAspectRatio="none">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M-20 ${70 + i * 34} C 80 ${30 + i * 34}, 160 ${110 + i * 34}, 260 ${70 + i * 34} S 400 ${40 + i * 34}, 440 ${80 + i * 34}`}
            fill="none"
            stroke={barva}
            strokeWidth="2"
            opacity={0.1 + i * 0.03}
          />
        ))}
      </svg>
    );
  if (id === "tecky")
    return (
      <svg {...spolecne} viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 11 * 7 }, (_, n) => (
          <circle key={n} cx={20 + (n % 11) * 38} cy={18 + Math.floor(n / 11) * 38} r={2.2 + ((n * 7) % 5) * 0.5} fill={barva} opacity="0.16" />
        ))}
      </svg>
    );
  // lístky
  const list = "M0 0 C 22 -34 78 -30 88 -22 C 82 22 34 40 0 0 Z";
  return (
    <svg {...spolecne} viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">
      {[
        [300, 70, 1.5, -8],
        [250, 200, 1.1, 20],
        [40, 215, 0.9, -30],
        [350, 190, 0.7, 40],
      ].map(([x, y, s, r], i) => (
        <path key={i} d={list} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={barva} opacity={0.13} />
      ))}
    </svg>
  );
}

export function Karta({
  vzhled,
  jmeno,
  body,
  kredit,
  vybrana,
  vyber,
  posun,
}: {
  vzhled: VzhledKarty;
  jmeno: string;
  body: number;
  kredit: number;
  // úpravy samolepek (jen na stránce účtu): která je vybraná a jak ji posunout
  vybrana?: number;
  vyber?: (i: number) => void;
  posun?: (i: number, x: number, y: number) => void;
}) {
  const b = BARVY.find((x) => x.id === vzhled.barva) ?? BARVY[0];
  const u = uroven(body);
  const ram = useRef<HTMLDivElement>(null);
  const tazena = useRef<number | null>(null);
  const naTah = (e: React.PointerEvent) => {
    if (tazena.current === null || !posun || !ram.current) return;
    const r = ram.current.getBoundingClientRect();
    posun(
      tazena.current,
      Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)),
      Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)),
    );
  };
  return (
    <div
      ref={ram}
      onPointerMove={naTah}
      onPointerUp={() => (tazena.current = null)}
      onPointerLeave={() => (tazena.current = null)}
      className="relative aspect-[1.586] w-full max-w-md touch-none overflow-hidden rounded-[1.6rem] p-5 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.55)] sm:p-6"
      style={{ background: `linear-gradient(135deg, ${b.od}, ${b.do})`, color: b.text }}
    >
      <Vzor id={vzhled.vzor} barva={b.zvyrazneni} />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.25em] opacity-70">Věrnostní karta</p>
            <p className="mt-0.5 text-xl font-extrabold leading-none tracking-tight sm:text-2xl">{ZNACKA}</p>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-widest"
            style={{ background: b.zvyrazneni, color: b.do }}
          >
            {u.nazev}
          </span>
        </div>

        <div>
          <p className="text-4xl font-extrabold leading-none tabular-nums sm:text-5xl">
            {body.toLocaleString("cs-CZ")}
            <span className="ml-2 text-base font-bold opacity-70">bodů</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: "rgba(127,127,127,0.28)" }}>
            <div className="h-full rounded-full" style={{ width: `${Math.round(u.postup * 100)}%`, background: b.zvyrazneni }} />
          </div>
          <p className="mt-1.5 text-xs font-semibold opacity-80">
            {u.dalsi ? `Do úrovně ${u.dalsi.nazev} zbývá ${u.zbyva.toLocaleString("cs-CZ")} bodů` : "Nejvyšší úroveň"}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3">
          <p className="min-w-0 truncate text-base font-bold">{vzhled.napis || jmeno}</p>
          {kredit > 0 && (
            <p className="shrink-0 text-right text-xs font-bold leading-tight">
              <span className="opacity-70">odměna k použití</span>
              <br />
              <span className="text-lg tabular-nums">{kredit.toLocaleString("cs-CZ")} Kč</span>
            </p>
          )}
        </div>
      </div>
      {/* samolepky leží nad vším; šířka základní samolepky je 18 % karty */}
      {(vzhled.samolepky ?? []).map((n, i) => (
        <div
          key={i}
          onPointerDown={(e) => {
            if (!vyber) return;
            e.preventDefault();
            vyber(i);
            tazena.current = i;
          }}
          className={`absolute ${vyber ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"} ${
            vybrana === i ? "drop-shadow-[0_0_0.35rem_rgba(255,255,255,0.95)]" : "drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
          }`}
          style={{
            left: `${n.x}%`,
            top: `${n.y}%`,
            width: `${18 * n.s}%`,
            transform: `translate(-50%, -50%) rotate(${n.r}deg)`,
          }}
        >
          <Samolepka typ={n.typ} className="block h-auto w-full" />
        </div>
      ))}
    </div>
  );
}

// Kartička na stránce účtu: náhled, který se mění hned při volbě vzhledu,
// a formulář, kterým se vzhled uloží.
export default function Karticka({
  vychozi,
  jmeno,
  body,
  kredit,
  ziskano,
}: {
  vychozi: VzhledKarty;
  jmeno: string;
  body: number;
  kredit: number;
  // kolik samolepek si zákazník nákupy vysloužil
  ziskano: number;
}) {
  const [v, setV] = useState<VzhledKarty>({ ...vychozi, samolepky: vychozi.samolepky ?? [] });
  const [vybrana, setVybrana] = useState<number | undefined>(undefined);
  const nalepene = v.samolepky ?? [];
  const limit = Math.min(ziskano, MAX_SAMOLEPEK);
  const volne = Math.max(0, limit - nalepene.length);
  const zmenSamolepku = (i: number, cast: Partial<Nalepena>) =>
    setV((s) => ({ ...s, samolepky: (s.samolepky ?? []).map((n, k) => (k === i ? { ...n, ...cast } : n)) }));
  const aktivni = vybrana !== undefined ? nalepene[vybrana] : undefined;
  const volba = (aktivni: boolean) =>
    `rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-colors ${
      aktivni ? "border-pine bg-pine text-cream" : "border-ink/15 hover:border-ink/40"
    }`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-start">
      <Karta
        vzhled={v}
        jmeno={jmeno}
        body={body}
        kredit={kredit}
        vybrana={vybrana}
        vyber={setVybrana}
        posun={(i, x, y) => zmenSamolepku(i, { x, y })}
      />

      <div>
        <form action="/api/obchod/ucet" method="post" className="grid gap-4">
          <input type="hidden" name="akce" value="karta" />
          <input type="hidden" name="barva" value={v.barva} />
          <input type="hidden" name="vzor" value={v.vzor} />
          <input type="hidden" name="samolepky" value={JSON.stringify(nalepene)} />
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-ink-muted">Barva</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {BARVY.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setV({ ...v, barva: b.id })}
                  aria-pressed={v.barva === b.id}
                  aria-label={b.nazev}
                  title={b.nazev}
                  className={`h-10 w-10 rounded-full border-4 transition-transform hover:scale-110 ${
                    v.barva === b.id ? "border-ink" : "border-white"
                  }`}
                  style={{ background: `linear-gradient(135deg, ${b.od}, ${b.do})` }}
                />
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-ink-muted">Vzor</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {VZORY.map((x) => (
                <button key={x.id} type="button" onClick={() => setV({ ...v, vzor: x.id })} aria-pressed={v.vzor === x.id} className={volba(v.vzor === x.id)}>
                  {x.nazev}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="text-sm font-bold uppercase tracking-widest text-ink-muted">Nápis na kartě</span>
            <input
              name="napis"
              value={v.napis}
              onChange={(e) => setV({ ...v, napis: e.target.value.slice(0, 22) })}
              placeholder={jmeno}
              maxLength={22}
              className="mt-2 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3 text-base outline-none focus:border-pine focus:bg-white"
            />
          </label>
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-ink-muted">
              Samolepky · {nalepene.length} z {limit}
            </p>
            {limit === 0 ? (
              <p className="mt-2 !text-base !leading-snug text-ink-soft">
                Zatím žádnou nemáte. Za každý zaplacený nákup od {SAMOLEPKA_OD_KC} Kč dostanete jednu a nalepíte si ji,
                kam chcete.
              </p>
            ) : (
              <>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SAMOLEPKY.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      disabled={volne === 0}
                      title={x.nazev}
                      aria-label={`Nalepit: ${x.nazev}`}
                      onClick={() => {
                        setV((s) => ({
                          ...s,
                          samolepky: [...(s.samolepky ?? []), { typ: x.id, x: 78, y: 50, s: 1, r: -8 }],
                        }));
                        setVybrana(nalepene.length);
                      }}
                      className="h-12 w-12 rounded-2xl border border-ink/15 bg-white/70 p-1.5 transition-transform hover:scale-110 disabled:opacity-40 disabled:hover:scale-100"
                    >
                      <Samolepka typ={x.id} className="h-full w-full" />
                    </button>
                  ))}
                </div>
                <p className="mt-2 !text-sm !leading-snug text-ink-muted">
                  {volne > 0
                    ? `Můžete nalepit ještě ${volne}. Klikněte na samolepku a na kartě ji přetáhněte, kam chcete.`
                    : "Všechny samolepky jsou nalepené. Další dostanete za větší nákup."}
                </p>
                {aktivni && vybrana !== undefined && (
                  <div className="mt-3 grid gap-3 rounded-2xl border border-ink/15 bg-white/60 p-4">
                    <label className="flex items-center gap-3 text-sm font-bold">
                      <span className="w-20">Velikost</span>
                      <input
                        type="range"
                        min={0.5}
                        max={1.8}
                        step={0.05}
                        value={aktivni.s}
                        onChange={(e) => zmenSamolepku(vybrana, { s: Number(e.target.value) })}
                        className="flex-1 accent-[#1F4A46]"
                      />
                    </label>
                    <label className="flex items-center gap-3 text-sm font-bold">
                      <span className="w-20">Pootočení</span>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={aktivni.r}
                        onChange={(e) => zmenSamolepku(vybrana, { r: Number(e.target.value) })}
                        className="flex-1 accent-[#1F4A46]"
                      />
                    </label>
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setV((s) => ({ ...s, samolepky: (s.samolepky ?? []).filter((_, k) => k !== vybrana) }));
                          setVybrana(undefined);
                        }}
                        className="rounded-full border border-ink/25 px-4 py-2 text-sm font-bold hover:bg-ink/5"
                      >
                        Odlepit tuhle samolepku
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <div>
            <button className="rounded-full bg-pine px-7 py-3.5 text-base font-bold text-cream transition-colors hover:bg-forest-dark">
              Uložit vzhled
            </button>
          </div>
        </form>

        <div className="mt-8">
          <p className="text-sm font-bold uppercase tracking-widest text-ink-muted">Jak to funguje</p>
          <p className="mt-2 !text-base !leading-snug text-ink-soft">
            Za každých {KC_ZA_BOD} Kč zaplaceného zboží je jeden bod. Body se připisují, jakmile je objednávka
            zaplacená. S každou novou úrovní dostanete odměnu, která se sama odečte při dalším nákupu. Za každý
            nákup od {SAMOLEPKA_OD_KC} Kč je navíc samolepka na kartu.
          </p>
          <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10 text-base">
            {UROVNE.map((x, i) => (
              <li key={x.nazev} className={`flex items-center justify-between gap-4 py-2 ${uroven(body).cislo >= i ? "font-bold" : "text-ink-soft"}`}>
                <span>
                  {uroven(body).cislo >= i ? "✓ " : ""}
                  {x.nazev}
                </span>
                <span className="tabular-nums">
                  {x.od.toLocaleString("cs-CZ")} bodů{x.odmena ? ` · odměna ${x.odmena} Kč` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
