import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HESLO_MIN, ucetProHeslo, uctyZapnute } from "@/lib/obchod/server/ucty";

export const metadata: Metadata = { title: "Nové heslo", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const pole =
  "w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3.5 text-base outline-none transition-colors placeholder:text-ink-muted/60 focus:border-pine focus:bg-white";
const tlacitko =
  "rounded-full bg-pine px-7 py-3.5 text-base font-bold text-cream transition-colors hover:bg-forest-dark";

export default async function Heslo({
  searchParams,
}: {
  searchParams: Promise<{ t?: string; chyba?: string; ok?: string }>;
}) {
  if (!uctyZapnute()) notFound();
  const { t, chyba, ok } = await searchParams;
  const ucet = t ? await ucetProHeslo(t) : null;
  const platny = Boolean(ucet);
  // nový účet si heslo nastavuje poprvé
  const novy = Boolean(ucet && !ucet.overen);

  return (
    <div className="mx-auto max-w-xl px-4 pb-20 pt-10 md:pb-28 md:pt-16">
      <h1 className="text-5xl font-extrabold uppercase leading-[1.05] tracking-tight">
        {novy ? "Nastavte si heslo" : "Nové heslo"}
      </h1>
      {novy && (
        <p className="mt-4 text-lg text-ink-soft">Poslední krok registrace. Po uložení budete rovnou přihlášeni.</p>
      )}

      {ok === "poslano" && (
        <p role="status" className="mt-6 rounded-2xl bg-lime px-4 py-3 !text-base font-semibold !leading-snug text-pine">
          Pokud u nás účet s tímhle e-mailem je, poslali jsme na něj odkaz pro nastavení hesla. Platí dvě hodiny.
        </p>
      )}
      {(chyba === "odkaz" || (t && !platny)) && (
        <p role="alert" className="mt-6 rounded-2xl bg-[#F4C7B8] px-4 py-3 !text-base font-semibold !leading-snug text-[#5A1A0A]">
          Odkaz už neplatí. Nechte si prosím poslat nový.
        </p>
      )}
      {chyba === "heslo-kratke" && (
        <p role="alert" className="mt-6 rounded-2xl bg-[#F4C7B8] px-4 py-3 !text-base font-semibold !leading-snug text-[#5A1A0A]">
          Heslo musí mít aspoň {HESLO_MIN} znaků.
        </p>
      )}
      {chyba === "limit" && (
        <p role="alert" className="mt-6 rounded-2xl bg-[#F4C7B8] px-4 py-3 !text-base font-semibold !leading-snug text-[#5A1A0A]">
          Moc pokusů za sebou. Zkuste to prosím za hodinu.
        </p>
      )}

      {t && platny ? (
        <form action="/api/obchod/ucet" method="post" className="mt-8 grid gap-3">
          <input type="hidden" name="akce" value="nove-heslo" />
          <input type="hidden" name="t" value={t} />
          <input
            className={pole}
            type="password"
            name="heslo"
            placeholder={`Nové heslo, aspoň ${HESLO_MIN} znaků`}
            autoComplete="new-password"
            required
            minLength={HESLO_MIN}
            maxLength={200}
          />
          <div className="mt-2">
            <button className={tlacitko}>Uložit heslo</button>
          </div>
        </form>
      ) : (
        <form action="/api/obchod/ucet" method="post" className="mt-8 grid gap-3">
          <input type="hidden" name="akce" value="zapomenute" />
          <p className="!text-base text-ink-soft">Napište e-mail, na který máte účet. Pošleme vám odkaz.</p>
          <input className={pole} type="email" name="email" placeholder="E-mail" autoComplete="email" required maxLength={80} />
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <button className={tlacitko}>Poslat odkaz</button>
            <Link href="/obchod/ucet" className="text-base font-bold underline underline-offset-4">
              Zpět na přihlášení
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
