#!/bin/bash
# Zapne odesílání e-mailů e-shopu přes schránku na vlastní doméně (Seznam Email Profi).
# Heslo se bere z Klíčenky macOS, nikde se nevypisuje. Nejdřív ho do ní uložte:
#   security add-generic-password -U -s herbkram-smtp -a info@herbkram.cz -w
# (příkaz se na heslo zeptá). Potom: bash nasazeni/posta.sh a nakonec bash nasazeni/nasadit.sh
set -euo pipefail
# Adresa serveru a klíč nejsou v repozitáři (je veřejný), ale v ~/.config/herbkram/server.env:
#   SRV=uzivatel@adresa
#   KEY=~/.ssh/klic
[ -f ~/.config/herbkram/server.env ] || { echo "Chybí ~/.config/herbkram/server.env (SRV=…, KEY=…)."; exit 1; }
. ~/.config/herbkram/server.env; KEY="${KEY/#\~/$HOME}"
ADRESA="${1:-info@herbkram.cz}"
HESLO="$(security find-generic-password -s herbkram-smtp -a "$ADRESA" -w)" || { echo "Heslo pro $ADRESA v Klíčence není (služba herbkram-smtp)."; exit 1; }
printf '%s\n' "$ADRESA" "$HESLO" | ssh -i $KEY $SRV 'set -e
read -r ADRESA; read -r HESLO; F=/opt/herbkram/env; umask 077
grep -v -E "^(OBCHOD_SMTP_UZIVATEL|OBCHOD_SMTP_HESLO|OBCHOD_EMAIL_OD|OBCHOD_EMAIL_OBSLUHA)=" $F > $F.n
{ echo "OBCHOD_SMTP_UZIVATEL=$ADRESA"; echo "OBCHOD_SMTP_HESLO=$HESLO"
  echo "OBCHOD_EMAIL_OD=Herbkrám <$ADRESA>"; echo "OBCHOD_EMAIL_OBSLUHA=$ADRESA"; } >> $F.n
cat $F.n > $F; rm $F.n; echo "Nastaveno pro $ADRESA. Teď pusťte nasazeni/nasadit.sh"'
