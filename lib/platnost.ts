// Platí do konce dne `platiDo` (RRRR-MM-DD, český čas). Stránka může být
// vygenerovaná dopředu, proto se to hlídá i v prohlížeči.
export function platne(platiDo: string) {
  const dnes = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(new Date());
  return dnes <= platiDo;
}
