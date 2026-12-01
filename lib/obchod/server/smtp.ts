// Odeslání e-mailu přes SMTP poštovní schránky (např. Seznam Email Profi),
// bez knihovny: šifrované spojení (port 587 se STARTTLS, nebo 465) a přihlášení
// jménem a heslem. Výchozí je 587, protože Hetzner odchozí port 465 blokuje.
//
//   OBCHOD_SMTP_UZIVATEL   celá adresa schránky, např. info@herbkram.cz
//   OBCHOD_SMTP_HESLO      heslo ke schránce
//   OBCHOD_SMTP_HOST       výchozí smtp.seznam.cz
//   OBCHOD_SMTP_PORT       výchozí 587

import { randomUUID } from "node:crypto";
import { connect as netConnect, type Socket } from "node:net";
import { connect as tlsConnect, type TLSSocket } from "node:tls";

const e = process.env;
const HOST = e.OBCHOD_SMTP_HOST || "smtp.seznam.cz";
const PORT = Number(e.OBCHOD_SMTP_PORT || 587);
// Šifrování od začátku spojení (port 465, nebo vynucené OBCHOD_SMTP_TLS=1).
const HNED_TLS = PORT === 465 || e.OBCHOD_SMTP_TLS === "1";
const UZIVATEL = e.OBCHOD_SMTP_UZIVATEL || "";
const HESLO = e.OBCHOD_SMTP_HESLO || "";

export const smtpZapnuto = () => Boolean(UZIVATEL && HESLO);

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
// Hlavička s diakritikou (předmět, jméno odesílatele)
const hlavicka = (s: string) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`);
// „Herbkrám <info@herbkram.cz>“ → jméno a holá adresa
function adresa(s: string) {
  const m = s.match(/^\s*(.*?)\s*<([^<>\s]+)>\s*$/);
  return m ? { jmeno: m[1], mail: m[2] } : { jmeno: "", mail: s.trim() };
}
const cista = (s: string) => s.replace(/[\r\n]/g, " ");
// Adresa jde do příkazů SMTP, proto nesmí obsahovat mezery, konce řádků ani
// špičaté závorky — jinak by šlo do spojení vložit cizí příkaz.
function overena(s: string) {
  const mail = adresa(s).mail;
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(mail)) throw new Error("SMTP: neplatná adresa");
  return mail;
}

export async function posliSmtp(z: {
  od: string;
  komu: string[];
  predmet: string;
  html: string;
  odpovedet?: string;
}) {
  const od = { jmeno: adresa(z.od).jmeno, mail: overena(z.od) };
  const komu = z.komu.map(overena);
  const odpovedet = z.odpovedet ? overena(z.odpovedet) : undefined;
  const telo = (b64(z.html).match(/.{1,76}/g) ?? []).join("\r\n");
  const zprava = [
    `From: ${od.jmeno ? `${hlavicka(cista(od.jmeno))} <${od.mail}>` : od.mail}`,
    `To: ${komu.join(", ")}`,
    `Subject: ${hlavicka(cista(z.predmet))}`,
    ...(odpovedet ? [`Reply-To: ${odpovedet}`] : []),
    `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${randomUUID()}@${od.mail.split("@")[1] ?? "localhost"}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    telo,
  ].join("\r\n");

  // Rozhovor se serverem po řádcích. Odpověď může mít víc řádků; poslední
  // má za kódem mezeru. Stejný čtecí kód slouží před šifrováním i po něm.
  let spojeni: Socket | TLSSocket;
  let zasobnik = "";
  let cekajici: ((radek: string) => void)[] = [];
  let odpovedi: string[] = [];
  let chyba: Error | null = null;
  const napoj = (s: Socket | TLSSocket) => {
    spojeni = s;
    zasobnik = "";
    s.setEncoding("utf8");
    s.setTimeout(15000, () => s.destroy(new Error("SMTP: vypršel čas")));
    s.on("data", (d: string) => {
      zasobnik += d;
      let i: number;
      while ((i = zasobnik.indexOf("\r\n")) >= 0) {
        const radek = zasobnik.slice(0, i);
        zasobnik = zasobnik.slice(i + 2);
        if (/^\d{3} /.test(radek)) {
          const dalsi = cekajici.shift();
          if (dalsi) dalsi(radek);
          else odpovedi.push(radek);
        }
      }
    });
    s.on("error", (err) => {
      chyba = err;
      cekajici.splice(0).forEach((f) => f("000 " + err.message));
    });
  };
  const odpoved = () =>
    new Promise<string>((hotovo) => {
      const uz = odpovedi.shift();
      if (uz) return hotovo(uz);
      if (chyba) return hotovo("000 " + chyba.message);
      cekajici.push(hotovo);
    });
  // Pošle příkaz a ověří, že odpověď začíná očekávaným kódem.
  const krok = async (prikaz: string | null, kod: string, co: string) => {
    if (prikaz !== null) spojeni.write(prikaz + "\r\n");
    const r = await odpoved();
    if (!r.startsWith(kod)) throw new Error(`SMTP ${co}: ${r.slice(0, 120)}`);
  };

  // Port 465 šifruje od začátku. Jiné porty (587) začínají nešifrovaně a na
  // šifrování přejdou příkazem STARTTLS; bez něj se heslo nikdy neposílá.
  if (HNED_TLS) napoj(tlsConnect({ host: HOST, port: PORT, servername: HOST }));
  else napoj(netConnect({ host: HOST, port: PORT }));

  try {
    await krok(null, "220", "pozdrav");
    await krok("EHLO herbkram.cz", "250", "EHLO");
    if (!HNED_TLS) {
      await krok("STARTTLS", "220", "STARTTLS");
      const holy = spojeni! as Socket;
      holy.removeAllListeners("data");
      holy.removeAllListeners("error");
      holy.setTimeout(0);
      cekajici = [];
      odpovedi = [];
      const sifrovane = tlsConnect({ socket: holy, servername: HOST });
      await new Promise<void>((ok, ne) => {
        sifrovane.once("secureConnect", () => ok());
        sifrovane.once("error", ne);
      });
      napoj(sifrovane);
      await krok("EHLO herbkram.cz", "250", "EHLO po šifrování");
    }
    await krok("AUTH LOGIN", "334", "přihlášení");
    await krok(b64(UZIVATEL), "334", "jméno");
    await krok(b64(HESLO), "235", "heslo");
    await krok(`MAIL FROM:<${od.mail}>`, "250", "odesílatel");
    for (const k of komu) await krok(`RCPT TO:<${k}>`, "25", "příjemce");
    await krok("DATA", "354", "DATA");
    // řádek začínající tečkou se musí zdvojit; base64 tělo ani hlavičky tečkou nezačínají
    await krok(zprava + "\r\n.", "250", "zpráva");
    spojeni!.write("QUIT\r\n");
  } finally {
    spojeni!.end();
  }
}
