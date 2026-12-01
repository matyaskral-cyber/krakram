#!/bin/bash
# Zapne podávání zásilek do Zásilkovny ze správy objednávek.
# Heslo API (klientská sekce Zásilkovny → Klientská podpora / API) se bere z Klíčenky
# macOS a nikde se nevypisuje. Nejdřív ho do ní uložte ve svém Terminálu:
#   security add-generic-password -U -s herbkram-zasilkovna -a api -w
# Potom: bash nasazeni/zasilkovna.sh [označení odesílatele]  a nakonec bash nasazeni/nasadit.sh
set -euo pipefail
# Adresa serveru a klíč nejsou v repozitáři (je veřejný), ale v ~/.config/herbkram/server.env:
#   SRV=uzivatel@adresa
#   KEY=~/.ssh/klic
[ -f ~/.config/herbkram/server.env ] || { echo "Chybí ~/.config/herbkram/server.env (SRV=…, KEY=…)."; exit 1; }
. ~/.config/herbkram/server.env; KEY="${KEY/#\~/$HOME}"
ODESILATEL="${1:-herbkram}"
HESLO="$(security find-generic-password -s herbkram-zasilkovna -a api -w)" || { echo "Heslo API v Klíčence není (služba herbkram-zasilkovna)."; exit 1; }
printf '%s\n' "$ODESILATEL" "$HESLO" | ssh -i $KEY $SRV 'set -e
read -r ODESILATEL; read -r HESLO; F=/opt/herbkram/env; umask 077
grep -v -E "^(ZASILKOVNA_API_HESLO|ZASILKOVNA_ODESILATEL)=" $F > $F.n
{ echo "ZASILKOVNA_API_HESLO=$HESLO"; echo "ZASILKOVNA_ODESILATEL=$ODESILATEL"; } >> $F.n
cat $F.n > $F; rm $F.n; echo "Nastaveno, odesílatel: $ODESILATEL. Teď pusťte nasazeni/nasadit.sh"'
