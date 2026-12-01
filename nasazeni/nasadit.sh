#!/bin/bash
# Nasadí e-shop Herbkrám na KSH server. Spouštět z Macu: bash nasazeni/nasadit.sh
# Sestavuje se tady na Macu (server má málo paměti), na server jde hotový balík.
set -euo pipefail
# Adresa serveru a klíč nejsou v repozitáři (je veřejný), ale v ~/.config/herbkram/server.env:
#   SRV=uzivatel@adresa
#   KEY=~/.ssh/klic
[ -f ~/.config/herbkram/server.env ] || { echo "Chybí ~/.config/herbkram/server.env (SRV=…, KEY=…)."; exit 1; }
. ~/.config/herbkram/server.env; KEY="${KEY/#\~/$HOME}"
HERE="$(cd "$(dirname "$0")" && pwd)"; APP="$(dirname "$HERE")"
cd "$APP"
echo "Nasazuji: $(git log --oneline -1) (+ $(git status --short | wc -l | tr -d ' ') neuložených souborů)"

# Proměnné potřebné už při sestavení (veřejný klíč mapy Zásilkovny, příp. Ověř18).
BUILD_ENV=~/.config/herbkram/build.env
[ -f "$BUILD_ENV" ] && set -a && . "$BUILD_ENV" && set +a
export NEXT_PUBLIC_ZASILKOVNA_KLIC="${NEXT_PUBLIC_ZASILKOVNA_KLIC:-59c1f966f68ab447}"

# Nastavení ze serveru platí i při sestavení: statické stránky (doprava a platba,
# ověření věku, zákaz indexování) se vykreslí už tady a musí vědět, co je zapojené.
# Hodnoty zůstanou jen v paměti tohoto běhu, do balíku se nezapisují.
while IFS='=' read -r K V; do
  [[ "$K" =~ ^[A-Z0-9_]+$ ]] && export "$K=$V"
done < <(ssh -i $KEY $SRV 'cat /opt/herbkram/env 2>/dev/null' || true)

python3 nasazeni/nahledy.py   # zmenšené obrázky do přehledů
rm -rf .next
NEXT_STANDALONE=1 npm run build >/tmp/herbkram-build.log 2>&1 || { tail -30 /tmp/herbkram-build.log; exit 1; }

STAGE="$(mktemp -d)"; trap 'rm -rf "$STAGE"' EXIT
cp -R .next/standalone/. "$STAGE/"
cp -R .next/static "$STAGE/.next/static"
cp -R public "$STAGE/public"
# Knihovna na zmenšování obrázků se sestavila pro Mac, server potřebuje linuxovou.
rm -rf "$STAGE"/node_modules/@img/sharp-darwin* "$STAGE"/node_modules/@img/sharp-libvips-darwin*
( cd "$STAGE" && npm install --no-save --no-audit --no-fund --os=linux --cpu=x64 --libc=glibc sharp >/dev/null 2>&1 )
find "$STAGE" -name .DS_Store -delete
rm -f "$STAGE"/.env*

# Proměnné pro běh: poprvé se soubor na serveru založí, potom už se nepřepisuje.
if ! ssh -i $KEY $SRV 'test -f /opt/herbkram/env'; then
  T="$(mktemp)"
  vercel env pull "$T" --environment production --yes >/dev/null 2>&1
  {
    grep -E '^KV_REST_API_(URL|TOKEN)=' "$T" | tr -d '"'
    echo "OBCHOD_TAJEMSTVI=$(openssl rand -hex 32)"
    echo "OBCHOD_SPRAVA_HESLO=$(security find-generic-password -s herbkram-sprava -w)"
    echo "OBCHOD_EMAIL_OD=Herbkrám <objednavky@herbkram.cz>"
    echo "OBCHOD_PRODAVAJICI=Matyáš Haruda, IČO 22334513, Horní Skrýchov 93, 377 01 Horní Skrýchov"
    echo "OBCHOD_JEN_ESHOP=1"
    echo "NEXT_PUBLIC_ZASILKOVNA_KLIC=$NEXT_PUBLIC_ZASILKOVNA_KLIC"
  } | ssh -i $KEY $SRV 'mkdir -p /opt/herbkram && umask 077 && cat > /opt/herbkram/env'
  rm -f "$T"
  echo "Založen /opt/herbkram/env"
fi

ssh -i $KEY $SRV 'mkdir -p /opt/herbkram/app'
rsync -az --delete -e "ssh -i $KEY" "$STAGE/" $SRV:/opt/herbkram/app/
scp -q -i $KEY "$HERE/traefik.yaml" $SRV:/data/coolify/proxy/dynamic/herbkram.yaml

ssh -i $KEY $SRV 'bash -s' <<'REMOTE'
set -euo pipefail
docker rm -f herbkram >/dev/null 2>&1 || true
mkdir -p /opt/herbkram/app/.next/cache   # zmenšené obrázky, jen v paměti kontejneru
docker run -d --name herbkram --restart unless-stopped --network coolify \
  --memory 512m --env-file /opt/herbkram/env \
  -e NODE_ENV=production -e PORT=3000 -e HOSTNAME=0.0.0.0 \
  -v /opt/herbkram/app:/app:ro -w /app --tmpfs /app/.next/cache:size=128m \
  node:22-slim node server.js >/dev/null
sleep 5
docker ps --filter name=^herbkram$ --format '{{.Names}} | {{.Status}}'
docker run --rm --network coolify curlimages/curl -s -o /dev/null -w 'uvnitř serveru: /obchod %{http_code}\n' http://herbkram:3000/obchod
docker logs --tail 5 herbkram 2>&1
REMOTE
echo "Hotovo. Kontrola zvenku: curl -sI https://herbkram.cz/obchod"
