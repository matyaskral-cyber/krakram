import {
  posliDokonceniRegistrace,
  posliUcetUzExistuje,
  posliZmenuHesla,
} from "@/lib/obchod/server/posta";
import {
  cistyEmail,
  emailOk,
  HESLO_MIN,
  hesloOtisk,
  hesloSedi,
  nactiUcet,
  odhlas,
  odkazZeton,
  prihlas,
  prihlasenyUcet,
  SLEVA_ZA_REGISTRACI,
  slevaVolna,
  stavKarty,
  ucetId,
  ucetProHeslo,
  uctyZapnute,
  ulozUcet,
  vekUctu,
  zalozUcet,
  type Ucet,
} from "@/lib/obchod/server/ucty";
import { cistaKarta } from "@/lib/obchod/vernost";
import { jeHttps, vLimitu, vLimituCelkem, zaklad, zNasehoWebu } from "@/lib/obchod/server/uloziste";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "";

// Pokladna a hlavička se ptají, kdo je přihlášený a jestli má nárok na slevu.
export async function GET() {
  const u = await prihlasenyUcet();
  if (!u) return Response.json({ zapnuto: uctyZapnute(), prihlasen: false });
  const karta = await stavKarty(u.id);
  return Response.json({
    zapnuto: true,
    prihlasen: true,
    body: karta.body,
    kredit: karta.kredit,
    jmeno: u.jmeno,
    prijmeni: u.prijmeni,
    email: u.email,
    telefon: u.telefon ?? "",
    sleva: (await slevaVolna(u)) ? SLEVA_ZA_REGISTRACI : 0,
    vekOveren: Boolean(vekUctu(u)),
  });
}

// Všechny úkony účtu jdou formulářem; odpovědí je přesměrování zpět.
export async function POST(req: Request) {
  if (!uctyZapnute() || !zNasehoWebu(req)) return new Response("Nedostupné.", { status: 404 });
  const web = zaklad(req);
  const zpet = (cesta: string) => Response.redirect(`${web}${cesta}`, 303);
  const data = await req.formData();
  const akce = String(data.get("akce") ?? "");
  // kam po přihlášení: jen cesty uvnitř e-shopu
  const dal = String(data.get("dal") ?? "");
  const cil = /^\/obchod(\/[\w\-/]*)?$/.test(dal) ? dal : "/obchod/ucet";

  if (akce === "odhlasit") {
    await odhlas();
    return zpet("/obchod/ucet");
  }

  if (akce === "registrace") {
    if (!(await vLimitu(req, "registrace", 6))) return zpet("/obchod/ucet?chyba=limit#registrace");
    const email = cistyEmail(data.get("email"));
    const jmeno = text(data.get("jmeno"), 40);
    const prijmeni = text(data.get("prijmeni"), 40);
    if (!emailOk(email) || !jmeno || !prijmeni) return zpet("/obchod/ucet?chyba=udaje#registrace");
    if (data.get("souhlas") !== "ano") return zpet("/obchod/ucet?chyba=souhlas#registrace");
    const novinky = data.get("novinky") === "ano";
    const ted = new Date().toISOString();
    const u: Ucet = {
      id: ucetId(email),
      email,
      jmeno,
      prijmeni,
      // Heslo se při registraci nezadává. Nastaví si ho až ten, kdo otevře
      // odkaz v e-mailu, takže účet nikdy nezačne platit s cizím heslem.
      heslo: "",
      vytvoreno: ted,
      overen: false,
      novinky,
      ...(novinky ? { novinkyKdy: ted } : {}),
    };
    if (await zalozUcet(u)) {
      await posliDokonceniRegistrace(email, jmeno, `${web}/obchod/ucet/heslo?t=${odkazZeton(u, "registrace")}`);
    } else {
      // Účet už existuje. Odpověď je stejná, ať se z ní nedá poznat, kdo účet má;
      // majiteli přijde e-mail podle stavu účtu.
      const stary = await nactiUcet(u.id);
      if (stary?.overen) await posliUcetUzExistuje(email, `${web}/obchod/ucet`);
      else if (stary) {
        // Nepotvrzený účet se nepřepisuje ani nepotvrzuje s heslem, které
        // mohl zadat někdo cizí. Majitel e-mailu dostane odkaz, kterým si
        // nastaví vlastní heslo; tím se účet potvrdí.
        await posliDokonceniRegistrace(
          email,
          stary.jmeno,
          `${web}/obchod/ucet/heslo?t=${odkazZeton(stary, "registrace")}`,
        );
      }
    }
    return zpet("/obchod/ucet?ok=registrace");
  }

  if (akce === "prihlaseni") {
    const email = cistyEmail(data.get("email"));
    const id = ucetId(email);
    if (!(await vLimitu(req, "prihlaseni", 15)) || !(await vLimituCelkem(`prihlaseni:${id}`, 10)))
      return zpet("/obchod/ucet?chyba=limit");
    const u = emailOk(email) ? await nactiUcet(id) : null;
    // heslo se ověřuje i u neexistujícího účtu, ať odpověď trvá stejně dlouho
    const sedi = await hesloSedi(String(data.get("heslo") ?? ""), u?.heslo ?? "AAAAAAAAAAAAAAAAAAAAAA:AAAA");
    if (!u || !sedi) return zpet("/obchod/ucet?chyba=prihlaseni");
    if (!u.overen) return zpet("/obchod/ucet?chyba=nepotvrzeno");
    await prihlas(u, jeHttps(req));
    return zpet(cil);
  }

  if (akce === "zapomenute") {
    if (!(await vLimitu(req, "heslo", 6))) return zpet("/obchod/ucet/heslo?chyba=limit");
    const email = cistyEmail(data.get("email"));
    const u = emailOk(email) ? await nactiUcet(ucetId(email)) : null;
    if (u) await posliZmenuHesla(email, `${web}/obchod/ucet/heslo?t=${odkazZeton(u, "heslo")}`);
    return zpet("/obchod/ucet/heslo?ok=poslano");
  }

  if (akce === "nove-heslo") {
    const zeton = String(data.get("t") ?? "");
    const u = await ucetProHeslo(zeton);
    if (!u) return zpet("/obchod/ucet/heslo?chyba=odkaz");
    const heslo = String(data.get("heslo") ?? "");
    if (heslo.length < HESLO_MIN || heslo.length > 200)
      return zpet(`/obchod/ucet/heslo?t=${encodeURIComponent(zeton)}&chyba=heslo-kratke`);
    // kdo přišel odkazem z e-mailu, tím zároveň potvrdil, že e-mail je jeho
    const novy = { ...u, heslo: await hesloOtisk(heslo), overen: true };
    await ulozUcet(novy);
    await prihlas(novy, jeHttps(req));
    return zpet(u.overen ? "/obchod/ucet?ok=heslo" : "/obchod/ucet?ok=potvrzeno");
  }

  // Dál už jen pro přihlášené.
  const u = await prihlasenyUcet();
  if (!u) return zpet("/obchod/ucet");

  if (akce === "karta") {
    const { samolepky } = await stavKarty(u.id);
    await ulozUcet({
      ...u,
      karta: cistaKarta(data.get("barva"), data.get("vzor"), data.get("napis"), data.get("samolepky"), samolepky),
    });
    return zpet("/obchod/ucet?ok=karta#karticka");
  }

  if (akce === "nastaveni") {
    const novinky = data.get("novinky") === "ano";
    await ulozUcet({
      ...u,
      jmeno: text(data.get("jmeno"), 40) || u.jmeno,
      prijmeni: text(data.get("prijmeni"), 40) || u.prijmeni,
      telefon: text(data.get("telefon"), 20) || undefined,
      novinky,
      ...(novinky !== u.novinky ? { novinkyKdy: new Date().toISOString() } : {}),
    });
    return zpet("/obchod/ucet?ok=ulozeno");
  }
  return zpet("/obchod/ucet");
}
