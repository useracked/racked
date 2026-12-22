"""Builds the Racked logo files in this folder from one definition.

The mark: the end of a loaded bar, plates small to big (it also reads as a rising
chart). The name is set in Archivo (assets/fonts) and turned into outlines, so the
SVGs look the same everywhere, font or no font.

Needs fonttools, uharfbuzz and brotli:  pip install fonttools uharfbuzz brotli
Run from anywhere:              python brand/make.py
Then the PNGs:                  node brand/png.mjs   (uses sharp from video/)
"""
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
FONT = HERE.parent / "assets/fonts/archivo-variable.woff2"

ORANGE = "#ff6b1a"
INK = "#16181d"
WHITE = "#ffffff"

# The mark on a 64 x 64 grid. Its shapes span x 6-58 and y 11.5-52.5.
BAR = (6, 29.5, 52, 5, 2.5)
PLATES = [(13, 22.5, 8, 19, 3), (24, 17.5, 8, 29, 3), (35, 11.5, 8, 41, 3)]
MARK_BOX = (6, 11.5, 52, 41)  # x, y, w, h


def shapes(fill: str, dx: float = 0, dy: float = 0, k: float = 1) -> str:
    out = []
    for x, y, w, h, r in [BAR, *PLATES]:
        out.append(
            f'<rect x="{dx + x * k:.2f}" y="{dy + y * k:.2f}" width="{w * k:.2f}" height="{h * k:.2f}" rx="{r * k:.2f}" fill="{fill}"/>'
        )
    return "".join(out)


def tile(size: float, x: float = 0, y: float = 0, rounded: bool = True) -> str:
    k = size / 64
    r = f' rx="{16 * k:.2f}"' if rounded else ""
    return f'<rect x="{x:.2f}" y="{y:.2f}" width="{size:.2f}" height="{size:.2f}"{r} fill="{ORANGE}"/>' + shapes(WHITE, x, y, k)


# ---- The name, as outlines ----------------------------------------------------
WEIGHT = 760
TRACKING = -0.035  # em


def wordmark(text: str = "Racked"):
    """Returns (path d at 1 unit = 1 em / upem, width, cap top, baseline) in font units, y down."""
    import io

    tt = TTFont(FONT)  # woff2: fontTools decompresses it (needs brotli); HarfBuzz wants plain TTF bytes.
    tt.flavor = None
    raw = io.BytesIO()
    tt.save(raw)
    data = raw.getvalue()
    tt = TTFont(io.BytesIO(data))
    upem = tt["head"].unitsPerEm
    face = hb.Face(data)
    font = hb.Font(face)
    font.set_variations({"wght": WEIGHT, "wdth": 100})
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True})

    from fontTools.varLib.instancer import instantiateVariableFont

    inst = instantiateVariableFont(tt, {"wght": WEIGHT, "wdth": 100})
    glyphs = inst.getGlyphSet()
    order = inst.getGlyphOrder()

    pen = SVGPathPen(glyphs)
    x = 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        # Font units are y-up; flip to SVG's y-down around the baseline (y = 0).
        tpen = TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset))
        glyphs[name].draw(tpen)
        x += pos.x_advance + TRACKING * upem
    width = x - TRACKING * upem
    cap = inst["OS/2"].sCapHeight
    return pen.getCommands(), width, cap, upem


def svg(w: float, h: float, body: str, title: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" width="{w:.0f}" height="{h:.0f}" role="img">'
        f"<title>{title}</title>{body}</svg>\n"
    )


def main() -> None:
    d, wwidth, cap, upem = wordmark()

    files = {}
    # The app icon: rounded orange tile.
    files["racked-icon.svg"] = svg(64, 64, tile(64), "Racked")
    # Full-bleed square, for profile pictures (Instagram, Facebook crop it to a circle) and Apple's icon.
    k = 0.78  # mark fits well inside the circle crop
    body = f'<rect width="64" height="64" fill="{ORANGE}"/>' + shapes(WHITE, 32 - 32 * k, 32 - 32 * k, k)
    files["racked-icon-square.svg"] = svg(64, 64, body, "Racked")
    # The mark alone, for any background.
    mx, my, mw, mh = MARK_BOX
    for name, colour in [("orange", ORANGE), ("ink", INK), ("white", WHITE)]:
        files[f"racked-mark-{name}.svg"] = svg(mw, mh, shapes(colour, -mx, -my), "Racked")

    # Wordmark alone, cap height 100 units of the output.
    scale = 100 / cap
    ww, wh = wwidth * scale, cap * scale
    # Descender-free word, so the box is cap height. "R" sits on the baseline.
    def word(fill: str, x: float, y_base: float, s: float) -> str:
        return f'<path transform="translate({x:.2f} {y_base:.2f}) scale({s:.5f})" d="{d}" fill="{fill}"/>'

    for name, colour in [("ink", INK), ("white", WHITE)]:
        files[f"racked-wordmark-{name}.svg"] = svg(ww + 4, wh + 4, word(colour, 2, wh + 2, scale), "Racked")

    # Horizontal logo: icon at 1.55 x cap height, name beside it, centred on the icon.
    icon = 155
    gap = 40
    cap_px = 100
    s = cap_px / cap
    base = icon / 2 + cap_px / 2
    total_w = icon + gap + wwidth * s
    for name, colour in [("", INK), ("-white", WHITE)]:
        body = tile(icon) + word(colour, icon + gap, base, s)
        files[f"racked-logo{name}.svg"] = svg(total_w, icon, body, "Racked")

    for name, text in files.items():
        (HERE / name).write_text(text)
        print("wrote", name)


if __name__ == "__main__":
    main()
