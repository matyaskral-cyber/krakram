// E-maily e-shopu přes Resend (resend.com), bez knihovny. Bez klíče se
// neposílá nic. Chyba při odeslání nikdy neshodí objednávku, jen se zaloguje.

import { ZNACKA } from "@/lib/obchod/znacka";
import { DOPRAVY, PLATBY, radky, type Objednavka } from "../objednavka";
import { kc } from "../produkty";
import { ucetCesky } from "../qr";
import { branches } from "@/lib/pobocky";
import { nastaveni } from "./nastaveni";
import { klicObjednavky } from "./uloziste";

const e = process.env;
const API = e.RESEND_API_URL || "https://api.resend.com";
const OD = e.OBCHOD_EMAIL_OD || "";
const OBSLUHA = (e.OBCHOD_EMAIL_OBSLUHA || "")
  .split(",")
  .map((x) => x.trim())
  .filter(Boolean);

export const postaZapnuta = () => Boolean(e.RESEND_API_KEY && OD);

const h = (s: string) =>
  s.replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]!);

async function posli(komu: string[], predmet: string, html: string, odpovedet?: string) {
  if (!postaZapnuta() || komu.length === 0) return;
  try {
    const odpoved = await fetch(`${API}/emails`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${e.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: OD,
        to: komu,
        subject: predmet,
        html,
        ...(odpovedet ? { reply_to: odpovedet } : {}),
      }),
      cache: "no-store",
    });
    if (!odpoved.ok) console.error(`[obchod] e-mail neodešel: ${odpoved.status}`);
  } catch (chyba) {
    console.error("[obchod] e-mail neodešel", chyba);
  }
}

const odkaz = (o: Objednavka, web: string) =>
  `${web}/obchod/objednavka/${o.cislo}?k=${klicObjednavky(o.cislo)}`;

function kam(o: Objednavka) {
  const d = DOPRAVY.find((x) => x.id === o.doprava.id)!;
  if (o.doprava.id === "kuryr" && o.doprava.adresa) {
    const a = o.doprava.adresa;
    return `${d.nazev}: ${a.ulice}, ${a.psc} ${a.mesto}`;
  }
  if (o.doprava.id === "odber") {
    const p = branches.find((b) => b.slug === o.doprava.misto);
    return `${d.nazev}: ${p ? `${p.city}, ${p.address}` : o.doprava.misto}`;
  }
  return `${d.nazev}: ${o.doprava.misto}`;
}

function tabulka(o: Objednavka) {
  const radek = (a: string, b: string, tucne = false) =>
    `<tr><td style="padding:6px 0;${tucne ? "font-weight:700;" : ""}">${a}</td><td style="padding:6px 0;text-align:right;white-space:nowrap;${tucne ? "font-weight:700;" : ""}">${b}</td></tr>`;
  const zbozi = radky(o.polozky)
    .map((r) => radek(`${r.ks}× ${h(r.produkt.nazev)} (${h(r.v.nazev)})`, kc(r.ks * r.v.cena)))
    .join("");
  return `<table style="width:100%;border-collapse:collapse;margin:16px 0;border-top:1px solid #ddd;border-bottom:1px solid #ddd">${zbozi}${radek("Doprava", o.ceny.doprava ? kc(o.ceny.doprava) : "zdarma")}${radek("Celkem", kc(o.ceny.celkem), true)}</table>`;
}

function obal(telo: string) {
  const prodavajici = e.OBCHOD_PRODAVAJICI
    ? `<p style="color:#777;font-size:13px;margin-top:28px">${h(e.OBCHOD_PRODAVAJICI)}</p>`
    : "";
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1c2b26;max-width:560px;margin:0 auto;padding:24px">${telo}${prodavajici}</div>`;
}

const tlacitko = (adresa: string, text: string) =>
  `<p style="margin:24px 0"><a href="${adresa}" style="background:#1f4d3f;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:700;display:inline-block">${text}</a></p>`;

function pokynyKPlatbe(o: Objednavka) {
  if (o.platba.stav === "zaplaceno") return "<p>Platbu máme, jdeme balit.</p>";
  if (o.platba.id === "prevod") {
    const ucet = nastaveni.iban ? ucetCesky(nastaveni.iban) : "";
    return `<p><strong>Zbývá zaplatit převodem.</strong><br>${ucet ? `Účet: ${ucet}<br>` : ""}Částka: ${kc(o.ceny.celkem)}<br>Variabilní symbol: ${o.cislo}</p><p>QR kód pro bankovní aplikaci najdete na stránce objednávky. Jak platba dorazí, začneme balit.</p>`;
  }
  if (o.platba.id === "prodejna")
    return "<p>Zboží odložíme stranou, zaplatíte až u pultu. Vezměte si s sebou doklad totožnosti.</p>";
  return "<p>Objednávka čeká na platbu kartou. Dokončit ji můžete na stránce objednávky.</p>";
}

// Po odeslání objednávky: potvrzení zákazníkovi a upozornění obsluze.
export async function posliNovou(o: Objednavka, web: string) {
  const platba = PLATBY.find((p) => p.id === o.platba.id)!;
  await Promise.all([
    posli(
      [o.zakaznik.email],
      `Objednávka ${o.cislo} – ${ZNACKA}`,
      obal(
        `<h1 style="font-size:22px;margin:0 0 12px">Děkujeme, objednávku máme</h1><p>Číslo objednávky: <strong>${o.cislo}</strong></p>${tabulka(o)}<p>${h(kam(o))}<br>Platba: ${h(platba.nazev)}</p>${pokynyKPlatbe(o)}${tlacitko(odkaz(o, web), "Zobrazit objednávku")}`,
      ),
      OBSLUHA[0],
    ),
    posli(
      OBSLUHA,
      `Nová objednávka ${o.cislo} · ${kc(o.ceny.celkem)} · ${platba.nazev}`,
      obal(
        `<h1 style="font-size:22px;margin:0 0 12px">Nová objednávka ${o.cislo}</h1>${tabulka(o)}<p>${h(kam(o))}<br>Platba: ${h(platba.nazev)} (${o.platba.stav})<br>Věk: ${o.vek.zpusob === "online" ? "ověřen online" : o.vek.zpusob === "prodejna" ? "OVĚŘIT DOKLAD PŘI VÝDEJI" : "neověřuje se"}</p><p>${h(o.zakaznik.jmeno)} ${h(o.zakaznik.prijmeni)}<br>${h(o.zakaznik.email)}<br>${h(o.zakaznik.telefon)}</p>${o.poznamka ? `<p>Poznámka: ${h(o.poznamka)}</p>` : ""}${tlacitko(`${web}/obchod/sprava`, "Otevřít správu objednávek")}`,
      ),
      o.zakaznik.email,
    ),
  ]);
}

// Platba dorazila.
export async function posliZaplaceno(o: Objednavka, web: string) {
  await Promise.all([
    posli(
      [o.zakaznik.email],
      `Objednávka ${o.cislo} je zaplacená – ${ZNACKA}`,
      obal(
        `<h1 style="font-size:22px;margin:0 0 12px">Platba dorazila, jdeme balit</h1><p>Objednávka <strong>${o.cislo}</strong>, ${kc(o.ceny.celkem)}.</p><p>${h(kam(o))}</p>${tlacitko(odkaz(o, web), "Zobrazit objednávku")}`,
      ),
      OBSLUHA[0],
    ),
    posli(
      OBSLUHA,
      `ZAPLACENO: objednávka ${o.cislo} · ${kc(o.ceny.celkem)}`,
      obal(`<p>Objednávka <strong>${o.cislo}</strong> je zaplacená, může se balit.</p><p>${h(kam(o))}</p>${tlacitko(`${web}/obchod/sprava`, "Otevřít správu objednávek")}`),
    ),
  ]);
}

// Obsluha označila objednávku jako odeslanou nebo připravenou.
export async function posliOdeslano(o: Objednavka, web: string) {
  const odber = o.doprava.id === "odber";
  await posli(
    [o.zakaznik.email],
    odber
      ? `Objednávka ${o.cislo} je připravená k vyzvednutí – ${ZNACKA}`
      : `Objednávka ${o.cislo} je na cestě – ${ZNACKA}`,
    obal(
      `<h1 style="font-size:22px;margin:0 0 12px">${odber ? "Máte to připravené" : "Balík je na cestě"}</h1><p>Objednávka <strong>${o.cislo}</strong>.</p><p>${h(kam(o))}</p><p>${odber ? "Stavte se, až se vám to bude hodit." : "O doručení vám dá vědět dopravce."}</p>${tlacitko(odkaz(o, web), "Zobrazit objednávku")}`,
    ),
    OBSLUHA[0],
  );
}

export async function posliZruseno(o: Objednavka) {
  await posli(
    [o.zakaznik.email],
    `Objednávka ${o.cislo} byla zrušena – ${ZNACKA}`,
    obal(
      `<h1 style="font-size:22px;margin:0 0 12px">Objednávku jsme zrušili</h1><p>Objednávka <strong>${o.cislo}</strong> je zrušená. Pokud jste už zaplatili, peníze vám vrátíme. Kdyby něco nesedělo, odpovězte na tento e-mail.</p>`,
    ),
    OBSLUHA[0],
  );
}
