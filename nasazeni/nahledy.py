#!/usr/bin/env python3
# Vyrobí zmenšené obrázky produktů do podsložek m/ (karty v přehledu, košík,
# pokladna). Plná velikost zůstává pro detail produktu. Pouští ho nasadit.sh.
import pathlib, sys
from PIL import Image

KOREN = pathlib.Path(__file__).resolve().parent.parent / "public/obchod"
SIRKA = 520
n = 0
for f in list(KOREN.glob("*.webp")) + [x for d in ("p", "hh", "sy", "kk", "foto") for x in (KOREN / d).glob("*.webp")]:
    cil = f.parent / "m" / f.name
    if cil.exists() and cil.stat().st_mtime >= f.stat().st_mtime:
        continue
    cil.parent.mkdir(exist_ok=True)
    im = Image.open(f)
    im.thumbnail((SIRKA, SIRKA * 2))
    im.save(cil, quality=80, method=6)
    n += 1
print(f"náhledy: {n} nových")
