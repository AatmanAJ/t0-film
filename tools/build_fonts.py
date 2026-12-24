"""Build the film's static fonts from the open-licensed variable sources.

"Ledger Grotesk" is a tuned Zalando Sans (OFL 1.1). The medium has its most visible letters redrawn to the proportions
the film's typography calls for; the regular, used for small labels, only has a dollar sign and two figures of its own.
Outlines, advances and kerning live in `ledger-grotesk.json`. "Ledger Mono" is DejaVu Sans Mono with a slashed zero.
Inter and JetBrains Mono are plain instances. The film's text engine reads the classic
`kern` table, so that is the only kerning the static fonts carry.

    uv run --with fonttools,skia-pathops,uharfbuzz tools/build_fonts.py
"""
import json
import pathlib

import uharfbuzz as hb
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.ttLib.tables._k_e_r_n import KernTable_format_0
from fontTools.svgLib.path import parse_path
from fontTools.varLib import instancer
from pathops import LineCap, LineJoin, Path

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets/fonts"
SRC = FONTS / "src"

CHARSET = "".join(map(chr, range(0x20, 0x7F))) + "·•–—…“”‘’→"
NAME = "Ledger Grotesk"
# Letters that are not redrawn sit a little closer together than in the source, in font units.
TRACKING = -12
# The bar across the zero of the monospaced font, in font units.
SLASH = [[238, 490, 1], [838, 1242, 1], [934, 1164, 1], [334, 412, 1]]
WORD_SPACE = {"Medium": 165, "Regular": 192}


def instance(source: str, **axes: float) -> TTFont:
    font = instancer.instantiateVariableFont(TTFont(SRC / source, recalcTimestamp=False), axes)
    removeOverlaps(font)
    return subset(font)


def subset(font: TTFont) -> TTFont:
    options = Options(layout_features=[], notdef_outline=True)
    subsetter = Subsetter(options)
    subsetter.populate(text=CHARSET)
    subsetter.subset(font)
    for table in ("GPOS", "GSUB", "GDEF", "STAT", "DSIG"):
        if table in font:
            del font[table]
    return font


def draw(contours: list[list[list[int]]]):
    """A TrueType glyph from contours of [x, y, on-curve] points."""
    pen = TTGlyphPen(None)
    for points in contours:
        start = next(i for i, (_, _, on) in enumerate(points) if on)
        points = points[start:] + points[:start] + [points[start]]
        pen.moveTo(tuple(points[0][:2]))
        pending = []
        for x, y, on in points[1:]:
            pending.append((x, y))
            if on:
                pen.lineTo(pending[0]) if len(pending) == 1 else pen.qCurveTo(*pending)
                pending = []
        pen.closePath()
    return pen.glyph()


def draw_pen_lines(lines: list[dict]):
    """A TrueType glyph from SVG paths: a line with a width is stroked, one without is filled."""
    outline = Path()
    for line in lines:
        part = Path()
        parse_path(line["d"], part.getPen())
        if "width" in line:
            part.stroke(line["width"], LineCap.BUTT_CAP, LineJoin.MITER_JOIN, 4)
        outline.addPath(part)
    outline.simplify(clockwise=True)
    pen = TTGlyphPen(None)
    outline.draw(Cu2QuPen(pen, max_err=0.5))
    return pen.glyph()


def set_kerning(font: TTFont, pairs: dict[tuple[str, str], int]) -> None:
    """Write a `kern` table for pairs of characters."""
    cmap = font.getBestCmap()
    table = KernTable_format_0()
    table.coverage, table.version, table.apple = 1, 0, False
    table.kernTable = {(cmap[ord(a)], cmap[ord(b)]): value for (a, b), value in pairs.items()}
    font["kern"] = newTable("kern")
    font["kern"].version, font["kern"].kernTables = 0, [table]


def shaped_kerning(source: str, **axes: float) -> dict[tuple[str, str], int]:
    """What HarfBuzz adds between every two characters of the source font."""
    font = hb.Font(hb.Face(hb.Blob.from_file_path(str(SRC / source))))
    font.set_variations(axes)

    def width(text: str) -> int:
        buffer = hb.Buffer()
        buffer.add_str(text)
        buffer.guess_segment_properties()
        hb.shape(font, buffer, {"liga": False, "calt": False})
        return sum(position.x_advance for position in buffer.glyph_positions)

    alone = {char: width(char) for char in CHARSET}
    pairs = {(a, b): width(a + b) - alone[a] - alone[b] for a in CHARSET for b in CHARSET}
    return {pair: value for pair, value in pairs.items() if value}


def rename(font: TTFont, family: str, style: str) -> None:
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 16):
            record.string = family
        elif record.nameID == 6:
            record.string = f"{family.replace(' ', '')}-{style}"


def build_ledger_grotesk(style: str, weight: int) -> None:
    font = instance("ZalandoSans-VF.ttf", wght=weight, wdth=100)
    cmap, metrics = font.getBestCmap(), font["hmtx"]
    tuned = json.loads((ROOT / "tools/ledger-grotesk.json").read_text())[style]
    for code, name in cmap.items():
        advance, bearing = metrics[name]
        metrics[name] = (max(0, advance + TRACKING), bearing)
    metrics[cmap[ord(" ")]] = (WORD_SPACE[style], 0)
    glyphs = {char: draw(contours) for char, contours in tuned.get("letters", {}).items()}
    glyphs |= {char: draw_pen_lines(lines) for char, lines in tuned.get("drawn", {}).items()}
    for char, glyph in glyphs.items():
        name = cmap[ord(char)]
        glyph.recalcBounds(font["glyf"])
        font["glyf"][name] = glyph
        metrics[name] = (tuned["advance"][char], glyph.xMin)
    set_kerning(font, {tuple(pair): value for pair, value in tuned["kern"].items()})
    rename(font, NAME, style)
    font.save(FONTS / f"{NAME.replace(' ', '')}-{style}.ttf")


def build_static(source: str, target: str, **axes: float) -> None:
    font = instance(source, **axes)
    kerning = shaped_kerning(source, **axes)
    if kerning:
        set_kerning(font, kerning)
    font.save(FONTS / target)


def build_ledger_mono() -> None:
    """DejaVu Sans Mono with a slash across its zero in place of the dot, which is the zero's first contour."""
    font = subset(TTFont(SRC / "DejaVuSansMono.ttf", recalcTimestamp=False))
    name = font.getBestCmap()[ord("0")]
    points, ends, on_curve = font["glyf"][name].getCoordinates(font["glyf"])
    starts = [0, *(end + 1 for end in ends)]
    ring = [[[*points[i], on_curve[i]] for i in range(start, end + 1)] for start, end in zip(starts, ends)][1:]
    glyph = draw([*ring, SLASH])
    glyph.recalcBounds(font["glyf"])
    font["glyf"][name] = glyph
    rename(font, "Ledger Mono", "Regular")
    font.save(FONTS / "LedgerMono-Regular.ttf")


if __name__ == "__main__":
    build_ledger_grotesk("Medium", 515)
    build_ledger_grotesk("Regular", 400)
    build_static("Inter-VF.ttf", "Inter-Regular.ttf", wght=400, opsz=14)
    build_static("Inter-VF.ttf", "Inter-Medium.ttf", wght=500, opsz=14)
    build_static("Inter-VF.ttf", "Inter-SemiBold.ttf", wght=600, opsz=14)
    # The product screens are set in the older Inter 3.19, whose figures and "t" are wider.
    build_static("Inter3-VF.ttf", "Inter3-Regular.ttf", wght=400)
    build_static("Inter3-VF.ttf", "Inter3-Medium.ttf", wght=500)
    build_static("Inter3-VF.ttf", "Inter3-SemiBold.ttf", wght=600)
    build_static("Inter3-VF.ttf", "Inter3-Bold.ttf", wght=700)
    build_static("JetBrainsMono-VF.ttf", "JetBrainsMono-Regular.ttf", wght=400)
    build_ledger_mono()
    print("fonts written to", FONTS)
