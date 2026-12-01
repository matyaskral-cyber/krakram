#!/usr/bin/env python3
# Kartičky s QR kódem: logo, kód se znakem uprostřed, popisek a adresa pod ním.
# Spuštění: python3 logo/qr.py  → ~/Downloads/Herbkram_QR/
import json, pathlib, re, subprocess, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

TADY = pathlib.Path(__file__).parent
VEN = pathlib.Path.home() / "Downloads/Herbkram_QR"
VEN.mkdir(exist_ok=True)
TMAVA, SVETLA, LIMETA = "#16302D", "#F7F4EF", "#B4D777"

def pismo(vaha):
    f = instantiateVariableFont(TTFont(TADY.parent / "app/pismo/Outfit.ttf"), {"wght": vaha})
    return f, f.getGlyphSet(), f.getBestCmap(), f["hmtx"]
P800, P600 = pismo(800), pismo(600)

def text(s, stred_x, ucari, velikost, p, mezera=0.0):
    f, gs, cmap, hmtx = p
    k = velikost / f["head"].unitsPerEm
    sirka = sum(hmtx[cmap[ord(c)]][0] * k for c in s) + mezera * velikost * (len(s) - 1)
    x, d = stred_x - sirka / 2, []
    for c in s:
        g = cmap[ord(c)]
        pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x, ucari)))
        d.append(pen.getCommands())
        x += hmtx[g][0] * k + mezera * velikost
    return " ".join(d), sirka

def vlozene(soubor, x, y, sirka, barva):
    """Vloží logo ze složky logo/ na pozici, obarvené."""
    s = (TADY / soubor).read_text()
    vx, vy, vw, vh = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    k = sirka / vw
    cesty = "".join(re.findall(r"<path[^>]*/>", s))
    return f'<g transform="translate({x - vx * k:.2f} {y - vy * k:.2f}) scale({k:.5f})" fill="{barva}" fill-rule="evenodd">{cesty}</g>', vh * k

def karta(nazev, odkaz, stitek, adresa):
    m = json.loads(subprocess.check_output(["node", str(TADY / "qr.mjs"), odkaz], cwd=TADY.parent))
    n = len(m)
    W, H = 1000, 1360
    # kolem kódu musí zůstat bílý okraj aspoň 4 moduly, jinak ho čtečky nenajdou
    QR, QX, QY = 620, 190, 290
    b = QR / n
    oko = lambda x, y: (x < 7 and y < 7) or (x >= n - 7 and y < 7) or (x < 7 and y >= n - 7)
    # střed kódu zůstane volný pro znak (oprava chyb H to unese)
    volno = round(n * 0.19) | 1
    od = (n - volno) // 2
    ve_stredu = lambda x, y: od <= x < od + volno and od <= y < od + volno
    d = ""
    for y in range(n):
        for x in range(n):
            if m[y][x] and not oko(x, y) and not ve_stredu(x, y):
                d += f"M{QX + x * b + b * 0.03:.2f} {QY + y * b + b * 0.03:.2f}h{b * 0.94:.2f}v{b * 0.94:.2f}h-{b * 0.94:.2f}z"
    oci = ""
    for ox, oy in ((0, 0), (n - 7, 0), (0, n - 7)):
        x0, y0 = QX + ox * b, QY + oy * b
        oci += (f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{7*b:.2f}" height="{7*b:.2f}" rx="{0.7*b:.2f}" fill="{TMAVA}"/>'
                f'<rect x="{x0+b:.2f}" y="{y0+b:.2f}" width="{5*b:.2f}" height="{5*b:.2f}" rx="{0.25*b:.2f}" fill="#fff"/>'
                f'<rect x="{x0+2*b:.2f}" y="{y0+2*b:.2f}" width="{3*b:.2f}" height="{3*b:.2f}" rx="{0.3*b:.2f}" fill="{TMAVA}"/>')
    sx, sy, sv = QX + od * b, QY + od * b, volno * b
    znak, zv = vlozene("herbkram-znak.svg", 0, 0, sv * 0.50, LIMETA)
    znak = znak.replace("translate(", f"translate({sx + sv * 0.25:.2f} {sy + (sv - zv) / 2:.2f}) translate(", 1)
    logo, lv = vlozene("herbkram-radek.svg", (W - 430) / 2, 78, 430, TMAVA)
    st, sw = text(stitek, W / 2, 1100, 34, P800, 0.22)
    ad, _ = text(adresa, W / 2, 1218, 78 if len(adresa) < 16 else 62, P800)
    po, _ = text("Namiřte foťák telefonu", W / 2, 1290, 30, P600)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">'
           f'<rect width="{W}" height="{H}" rx="70" fill="{SVETLA}"/>{logo}'
           f'<rect x="{QX-90}" y="{QY-90}" width="{QR+180}" height="{QR+180}" rx="56" fill="#fff"/>'
           f'<path fill="{TMAVA}" d="{d}"/>{oci}'
           f'<rect x="{sx+b*0.3:.2f}" y="{sy+b*0.3:.2f}" width="{sv-b*0.6:.2f}" height="{sv-b*0.6:.2f}" rx="{sv*0.2:.2f}" fill="{TMAVA}"/>{znak}'
           f'<rect x="{W/2 - sw/2 - 34:.1f}" y="1056" width="{sw + 68:.1f}" height="62" rx="31" fill="{TMAVA}"/><path fill="{LIMETA}" d="{st}"/>'
           f'<path fill="{TMAVA}" d="{ad}"/><path fill="{TMAVA}" opacity="0.6" d="{po}"/></svg>\n')
    (VEN / f"{nazev}.svg").write_text(svg)
    import fitz
    s2 = svg.replace("<svg ", f'<svg width="{W*2}" height="{H*2}" ', 1)
    fitz.open(stream=s2.encode(), filetype="svg")[0].get_pixmap(alpha=False).save(str(VEN / f"{nazev}.png"))
    return VEN / f"{nazev}.png"

for args in (("Herbkram_QR_eshop", "https://herbkram.cz/qr", "E-SHOP", "herbkram.cz"),
             ("Herbkram_QR_instagram", "https://herbkram.cz/insta", "INSTAGRAM", "instagram.com/herbkram")):
    f = karta(*args)
    try:
        import cv2
        print(f.name, "→", cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(f)))[0] or "NEPŘEČTENO")
    except Exception as e:
        print(f.name, "(čtečka není)", e)
