# Logo Herb Krám složené z loga KraKrám.
# „Krám“ = písmena přímo z vektoru loga KraKrám: K s listem, r, a (1. řádek),
# čárka a m (2. řádek). „Herb“: r je z loga, b je zrcadlené „a“ s dotaženou
# stojkou, H jsou obdélníky v tloušťce K, e je z písma Outfit na míru ostatním.
# Spuštění: python3 logo/build.py  → logo/*.svg a logo/nahled.png
import re, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

TADY = pathlib.Path(__file__).parent
FONT = TADY.parent / "app/pismo/Outfit.ttf"
KRAKRAM = pathlib.Path.home() / "Projects/krakram-polep/assets/logo.svg"

src = KRAKRAM.read_text()
casti = re.findall(r"M[^M]+", re.search(r' d="([^"]+)"', src).group(1))
def body(i):
    n = [float(v) for v in re.findall(r"-?\d+\.?\d*", casti[i])]
    return list(zip(n[0::2], n[1::2]))
def cesta(b, dx=0.0, dy=0.0, zrcadlo=None):
    f = (lambda x: zrcadlo - x) if zrcadlo is not None else (lambda x: x)
    return "M" + " L".join(f"{f(x) + dx:.2f} {y + dy:.2f}" for x, y in b) + " Z"
def obd(x0, y0, x1, y1, dx=0.0, dy=0.0):
    return cesta([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], dx, dy)

# Míry loga KraKrám (jednotky jeho viewBoxu)
UCARI1, UCARI2 = 659.04, 1067.0     # účaří 1. a 2. řádku
VRCH = 185.6                        # vrch verzálky K
CAP = UCARI1 - VRCH
K_LIST, R1, A1, A1_DIRA = body(8), body(9), body(6), body(7)
CARKA, M2 = body(5), body(4)
DY2 = UCARI1 - UCARI2               # posun z 2. řádku na první

def kram(dx, dy):
    """Krám: Kra z 1. řádku, čárka a m z 2. řádku, rozestupy jako v logu."""
    return [
        cesta(K_LIST, dx, dy),
        cesta(R1, dx, dy),
        cesta(A1, dx, dy) + cesta(A1_DIRA, dx, dy),
        cesta(CARKA, dx + (573.0 - 541.0), dy + DY2),      # nad „a“ jako v 2. řádku
        cesta(M2, dx + (857.0 - 819.0), dy + DY2),          # za „a“ se stejnou mezerou
    ]
KRAM_SIRKA = 1263.14 + 38.0

# e z písma Outfit, zmenšené na výšku „a“ z loga a ztučněné na jeho tloušťku
font = instantiateVariableFont(TTFont(FONT), {"wght": 900})
gs = font.getGlyphSet()
E_K = (669.0 - 401.0) / 506.0
def e(x0, ucari):
    pen = SVGPathPen(gs)
    gs["e"].draw(TransformPen(pen, (E_K, 0, 0, -E_K, x0, ucari + 10 - 10 * E_K)))
    return "NZ" + pen.getCommands()   # obrysy písma se překrývají → vyplnit nonzero
from fontTools.pens.boundsPen import BoundsPen
bp = BoundsPen(gs); gs["e"].draw(bp)
E_L, E_P = bp.bounds[0] * E_K, bp.bounds[2] * E_K

def herb(dx, dy):
    """Herb na účaří 1. řádku (dy = posun). Vrací (cesty, šířka)."""
    c, x = [], 0.0
    # H: stojky jako K (98), vnitřní mezera a příčka v poměru písma
    c += [obd(x, VRCH, x + 98, UCARI1, dx, dy), obd(x + 286, VRCH, x + 384, UCARI1, dx, dy),
          obd(x + 90, 352.0, x + 294, 436.0, dx, dy)]
    x += 384 + 30
    c.append(e(dx + x - E_L, UCARI1 + dy)); x += (E_P - E_L) + 30
    c.append(cesta(R1, dx + x - 391.01, dy)); x += (564.93 - 391.01) + 16
    # b: „a“ zrcadlené kolem svislé osy + stojka dotažená k vrchu verzálek
    zr = 573.0 + 857.4
    posun = dx + x - 573.0
    c.append(cesta(A1, posun, dy, zr) + cesta(A1_DIRA, posun, dy, zr))
    c.append(obd(573.0, VRCH, 573.0 + 78.6, 420.0, posun, dy))
    x += 857.4 - 573.0
    return c, x

def tag(d, barva=None):
    nz = d.startswith("NZ")
    d = d[2:] if nz else d
    pravidlo = ' fill-rule="nonzero"' if nz else ""
    vypln = f' fill="{barva}"' if barva else ""
    return f'<path{pravidlo}{vypln} d="{d}"/>'

def uloz(nazev, cesty, vb):
    (TADY / f"{nazev}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="currentColor" fill-rule="evenodd">'
        + "".join(tag(d) for d in cesty) + "</svg>\n")

V = {}
# Jeden řádek: Herb Krám
h, wh = herb(0, 0)
MEZERA = 150
V["herbkram-radek"] = (h + kram(wh + MEZERA, 0), (0, 0, wh + MEZERA + KRAM_SIRKA, UCARI1 + 10))
# Dva řádky: Herb nad Krám; list z K roste do mezery mezi řádky
POSUN = UCARI1 + 35                 # o kolik níž je druhý řádek (list se vejde pod „Herb“)
h2, wh2 = herb(0, 0)
V["herbkram-dva-radky"] = (h2 + kram(0, POSUN), (0, 0, max(wh2, KRAM_SIRKA), UCARI1 + POSUN + 10))
# Samotné K s listem (ikona)
V["herbkram-znak"] = ([cesta(K_LIST)], (0, 0, 575.0, UCARI1))

import fitz
from PIL import Image
obr = []
for nazev, (cesty, (x, y, w, hh)) in V.items():
    uloz(nazev, cesty, f"{x} {y} {w:.1f} {hh:.1f}")
    for pozadi, barva in (("#F7F4EF", "#1F4A46"), ("#1F4A46", "#B4D777")):
        o = 90
        s2 = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x-o} {y-o} {w+2*o} {hh+2*o}" width="{(w+2*o)/2:.0f}" height="{(hh+2*o)/2:.0f}">'
              f'<rect x="{x-o}" y="{y-o}" width="{w+2*o}" height="{hh+2*o}" fill="{pozadi}"/>'
              + '<g fill-rule="evenodd">' + "".join(tag(d, barva) for d in cesty) + "</g></svg>")
        f = TADY / f"_n_{nazev}_{barva[1:]}.png"
        fitz.open(stream=s2.encode(), filetype="svg")[0].get_pixmap(alpha=False).save(f); obr.append(f)
im = [Image.open(f) for f in obr]
pary = list(zip(im[0::2], im[1::2]))
W = max(a.width + b.width for a, b in pary) + 60
H = sum(a.height + 20 for a, b in pary) + 20
plat = Image.new("RGB", (W, H), "white"); yy = 20
for a, b in pary:
    plat.paste(a, (20, yy)); plat.paste(b, (40 + a.width, yy)); yy += a.height + 20
plat.save(TADY / "nahled.png")
for f in obr: f.unlink()
print(plat.size)
