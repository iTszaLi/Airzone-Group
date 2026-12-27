"""Regenerate the website logo, browser icons and social card from the one official logo.

AIRZONE LOGISTICS is the only logo on the website. Deterministic processing only: cropping the empty
navy margin, proportional resizing and format conversion. The artwork is never traced, retyped,
recoloured or cut out of its background. The original in attached_assets/ is never modified.

Usage (from the repository root):  python scripts/prepare-brand-assets.py
Requires Pillow (pip install pillow).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "attached_assets/airzone_logistics_logo_2026.png"  # 1024x1024, on its own navy background
PUBLIC = ROOT / "artifacts/airzone-group/public"
OUT = PUBLIC / "assets/brand"

# Bump when the artwork changes, so browsers do not keep a cached file.
VERSION = "v3"

LOCKUP = (152, 52, 888, 896)  # emblem and lettering with an even margin
EMBLEM = (190, 50, 870, 724)  # emblem only, just above the lettering, for small icons
ORANGE, BLUE = (240, 96, 0), (28, 79, 174)


def background(art: Image.Image, size: tuple[int, int]) -> Image.Image:
    """The artwork's own background, continued: its empty left margin, softened and stretched."""
    return art.crop((0, 0, 150, 1024)).filter(ImageFilter.GaussianBlur(24)).resize(size, Image.LANCZOS)


def on_background(art: Image.Image, box: tuple[int, int, int, int], size: tuple[int, int], height: float) -> Image.Image:
    """A crop centred on the continued background; feathered edges, so no seam shows."""
    canvas = background(art, size)
    crop = art.crop(box)
    h = round(size[1] * height)
    crop = crop.resize((round(crop.width * h / crop.height), h), Image.LANCZOS)
    edge = max(2, h // 24)
    mask = Image.new("L", crop.size, 0)
    ImageDraw.Draw(mask).rectangle((edge, edge, crop.width - edge - 1, crop.height - edge - 1), fill=255)
    canvas.paste(crop, ((size[0] - crop.width) // 2, (size[1] - crop.height) // 2), mask.filter(ImageFilter.GaussianBlur(edge / 2)))
    return canvas


def favicon(art: Image.Image, size: int) -> Image.Image:
    """Emblem on a navy tile with rounded, transparent corners; slightly brighter so it reads at 16 px."""
    work = 768
    tile = on_background(art, EMBLEM, (work, work), 1.0).point(lambda p: min(255, round(p * 1.25)))
    corners = Image.new("L", (work * 2, work * 2), 0)
    ImageDraw.Draw(corners).rounded_rectangle((0, 0, work * 2 - 1, work * 2 - 1), radius=work * 2 * 0.2, fill=255)
    tile.putalpha(corners.resize((work, work), Image.LANCZOS))
    return tile.resize((size, size), Image.LANCZOS)


def main() -> None:
    art = Image.open(SRC).convert("RGB")
    lockup = art.crop(LOCKUP)
    for w in (160, 320, 640):
        lockup.resize((w, round(lockup.height * w / lockup.width)), Image.LANCZOS).save(OUT / f"airzone-logo-{VERSION}-{w}.webp", "WEBP", quality=92, method=6)
    art.save(OUT / f"airzone-logo-{VERSION}-1024.png", optimize=True)  # structured data and other sites

    icons = {s: favicon(art, s) for s in (16, 32, 48, 96, 192)}
    for s, im in icons.items():
        im.save(OUT / f"favicon-{VERSION}-{s}.png", optimize=True)
    for path in (OUT / f"favicon-{VERSION}.ico", PUBLIC / "favicon.ico"):
        icons[48].save(path, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=[icons[16], icons[32]])

    # Home-screen icons are large enough for the whole logo; the maskable one keeps it inside the safe circle.
    on_background(art, LOCKUP, (180, 180), 0.9).save(OUT / f"apple-touch-icon-{VERSION}.png", optimize=True)
    on_background(art, LOCKUP, (192, 192), 0.9).save(OUT / f"icon-{VERSION}-192.png", optimize=True)
    on_background(art, LOCKUP, (512, 512), 0.9).save(OUT / f"icon-{VERSION}-512.png", optimize=True)
    on_background(art, LOCKUP, (512, 512), 0.66).save(OUT / f"icon-{VERSION}-maskable-512.png", optimize=True)

    card = on_background(art, LOCKUP, (1200, 630), 0.86)
    d = ImageDraw.Draw(card)
    d.rectangle((0, 618, 599, 630), fill=BLUE)
    d.rectangle((600, 618, 1200, 630), fill=ORANGE)
    card.save(OUT / f"social-share-{VERSION}.png", optimize=True)
    print("Done:", ", ".join(sorted(p.name for p in OUT.glob(f"*{VERSION}*"))))


if __name__ == "__main__":
    main()
