import Link from "next/link";

// Stránka, která v e-shopu není (smazaný produkt, překlep v adrese).
export default function Nenalezeno() {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-2xl place-items-center px-4 py-20 text-center">
      <div>
        <h1 className="text-5xl font-extrabold uppercase leading-[1.05] tracking-tight md:text-6xl">
          Tohle tu není
        </h1>
        <p className="mt-5 text-lg text-ink-soft">
          Stránka neexistuje, nebo jsme zboží z nabídky stáhli.
        </p>
        <Link
          href="/obchod/sortiment"
          className="mt-8 inline-block rounded-full bg-pine px-8 py-4 text-lg font-bold text-cream"
        >
          Do sortimentu
        </Link>
      </div>
    </div>
  );
}
