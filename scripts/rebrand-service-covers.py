"""Put the current Airzone Logistics logo on the two branded service photos.

The supplied originals show the previous logo on the trailer and on the vest.
They are never modified: this script reads them from attached_assets/, removes
the old lettering, places the supplied logo artwork (not redrawn or recoloured)
and writes the website sizes.

Usage (from the repository root):  python scripts/rebrand-service-covers.py
Requires Pillow (pip install pillow).
"""
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
COVERS = ROOT / "attached_assets/service-covers"
LOGO = ROOT / "attached_assets/airzone_logistics_logo_2026.png"
OUT = ROOT / "artifacts/airzone-group/public/assets/photo"
SS = 4  # supersampling for the perspective placement


def line(p, q):
    """y as a function of x through two points."""
    (x0, y0), (x1, y1) = p, q
    return lambda x: y0 + (x - x0) * (y1 - y0) / (x1 - x0)


def clear_columns(im, xs, top, bottom, seed):
    """Replace top(x)..bottom(x) in every column with a blend of the clean surface above and below.

    The trailer panels and the cloth folds run vertically, so working column by column keeps
    the ribs, folds and shading. A little grain hides the smoothness of the blend.
    """
    px, rnd = im.load(), random.Random(seed)
    for x in xs:
        a, b = round(top(x)), round(bottom(x))
        up = [sum(px[x, y][c] for y in range(a - 4, a)) / 4 for c in range(3)]
        down = [sum(px[x, y][c] for y in range(b + 1, b + 5)) / 4 for c in range(3)]
        for y in range(a, b + 1):
            t, g = (y - a) / max(1, b - a), rnd.gauss(0, 1.1)
            px[x, y] = tuple(max(0, min(255, round(up[c] + (down[c] - up[c]) * t + g))) for c in range(3))


def place(im, art, x0, x1, top, bottom, lift, shade, radius=0):
    """Map art onto the area between x0..x1 and top(x)..bottom(x), keeping the light of the surface."""
    w, h = im.size
    big = art.convert("RGB").resize((art.width, art.height), Image.LANCZOS)
    mask = Image.new("L", big.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, big.width - 1, big.height - 1), radius=radius, fill=255)
    layer, cover = Image.new("RGB", (w * SS, h * SS)), Image.new("L", (w * SS, h * SS), 0)
    n = round((x1 - x0) * SS)
    for i in range(n):  # one thin vertical strip per supersampled column
        x = x0 + (i + 0.5) / SS
        a, b = top(x) * SS, bottom(x) * SS
        box = (i * big.width / n, 0, (i + 1) * big.width / n, big.height)
        size = (1, max(1, round(b) - round(a)))
        at = (round(x0 * SS) + i, round(a))
        layer.paste(big.resize(size, Image.BOX if big.height > size[1] else Image.BICUBIC, box=box), at)
        cover.paste(mask.resize(size, Image.BOX, box=box), at)
    layer, cover = layer.resize((w, h), Image.LANCZOS), cover.resize((w, h), Image.LANCZOS)
    soft = im.filter(ImageFilter.GaussianBlur(14)).convert("L").load()
    grey, lp, cp, px = im.convert("L").load(), layer.load(), cover.load(), im.load()
    for y in range(h):
        for x in range(w):
            k = cp[x, y] / 255
            if k <= 0:
                continue
            light = 1 + (grey[x, y] / max(1, soft[x, y]) - 1) * shade
            ink = [min(255, (lift[c] + lp[x, y][c] * (255 - lift[c]) / 255) * light) for c in range(3)]
            px[x, y] = tuple(round(px[x, y][c] * (1 - k) + ink[c] * k) for c in range(3))


def panel(logo, ratio, fill):
    """The logo artwork centred on a wider panel of its own background colour."""
    h = round(logo.height / fill)
    w = round(h * ratio)
    sheet = Image.new("RGB", (w, h), (15, 24, 37))
    edge = Image.new("L", logo.size, 0)  # feathered so the artwork's own background melts into the panel
    ImageDraw.Draw(edge).rectangle((26, 26, logo.width - 27, logo.height - 27), fill=255)
    sheet.paste(logo, ((w - logo.width) // 2, (h - logo.height) // 2), edge.filter(ImageFilter.GaussianBlur(9)))
    return sheet


def save(im, name, widths, quality):
    for w in widths:
        r = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(OUT / f"{name}-{w}.webp", "WEBP", quality=quality, method=6)
        print(f"  {name}-{w} {r.size}")


def truck(logo):
    im = Image.open(COVERS / "transportation-cover-original.webp").convert("RGB")
    rail_top, rail_low = line((296.7, 221), (774, 204.5)), line((305, 388), (768, 316.5))
    old_top = lambda x: 231 if 536 < x < 624 else (line((300, 281), (540, 264))(x) if x <= 536 else 245)
    clear_columns(im, range(306, 771), old_top, lambda x: line((310, 364.5), (766, 303.5))(x) + 1, 7)
    clear_columns(im, range(512, 533), lambda x: 214, lambda x: 226, 3)  # marker light the panel covers
    # Navy panel between two seams of the trailer, following its perspective.
    x0, x1 = 494, 654
    top, low = (lambda x: rail_top(x) + 3), (lambda x: rail_low(x) - 3)
    mid = (x0 + x1) / 2
    place(im, panel(logo, (x1 - x0) / (low(mid) - top(mid)), 0.97), x0, x1, top, low, (16, 20, 26), 0.8)
    return im


def vest(logo):
    im = Image.open(COVERS / "customs-clearance-cover-original.webp").convert("RGB")
    clear_columns(im, range(712, 776), lambda x: 293, line((712, 355), (776, 353)), 11)
    place(im, logo, 720.5, 769.5, line((720, 297), (770, 295)), line((720, 353), (770, 350.5)), (20, 24, 26), 0.6, radius=34)
    return im


def main():
    logo = Image.open(LOGO).convert("RGB").crop((131, 31, 907, 917))
    t = truck(logo)
    save(t, "transportation-cover", [1024, 800, 640], 86)
    save(vest(logo), "customs-clearance-cover", [1024, 800, 640], 86)
    # "Request a quote" menu thumbnail: the trailer from the same photo.
    t.crop(THUMB).resize((192, 144), Image.LANCZOS).save(OUT / "quote-trailer-192.webp", "WEBP", quality=84, method=6)


THUMB = (267, 113, 879, 572)

if __name__ == "__main__":
    main()
