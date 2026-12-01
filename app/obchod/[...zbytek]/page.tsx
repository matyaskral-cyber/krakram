import { notFound } from "next/navigation";

// Adresa v e-shopu, která neexistuje: ukáže se stránka „nenalezeno“ e-shopu
// (app/obchod/not-found.tsx), ne obecná hláška frameworku.
export default function Zbytek() {
  notFound();
}
