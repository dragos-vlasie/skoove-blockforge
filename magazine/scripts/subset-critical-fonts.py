"""Generate the inline font files with fonttools[woff]==4.60.1."""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


FONT_DIRECTORY = Path(__file__).resolve().parents[1] / "public" / "fonts"
CRITICAL_GLYPHS = (
    "U+0020-007E,U+00A0,U+00A9,U+00AE,U+00B0,U+00D7,U+2010-2015,"
    "U+2018-201F,U+2022,U+2026,U+2032-2033,U+2039-203A,U+20AC,U+2212"
)
# Include common Western European accented letters used in headlines, menus,
# bylines and article text. Keep the separately used italic face smaller.
WESTERN_EUROPEAN_ACCENTS = (
    "U+00C0-00C5,U+00C7-00CF,U+00D1-00D6,U+00D9-00DC,U+00DF-00E5,"
    "U+00E7-00EF,U+00F1-00F6,U+00F9-00FC,U+00FF"
)
SOURCES = (
    ("lato-latin-400-normal.woff2", "400-normal", "Regular"),
    ("lato-latin-700-normal.woff2", "700-normal", "Bold"),
    ("lato-latin-900-normal.woff2", "900-normal", "Black"),
    ("skoove-lato-italic.woff2", "400-italic", "Italic"),
)


def subset_face(source, suffix, style):
    destination = FONT_DIRECTORY / f"skoove-critical-{suffix}.woff2"
    glyphs = CRITICAL_GLYPHS if style == "Italic" else CRITICAL_GLYPHS + "," + WESTERN_EUROPEAN_ACCENTS
    subset.main([
        str(FONT_DIRECTORY / source),
        f"--output-file={destination}",
        "--flavor=woff2",
        f"--unicodes={glyphs}",
        "--name-IDs=*", "--name-languages=*", "--layout-features=*",
    ])
    with TTFont(destination) as font:
        # Keep the copyright and license metadata. Modified faces use a new name.
        family = "Skoove Critical Sans"
        postscript = "SkooveCriticalSans-" + style
        names = {
            1: family, 2: style, 3: postscript, 4: family + " " + style,
            6: postscript, 16: family, 17: style, 18: family + " " + style,
            20: postscript, 21: family, 22: style, 25: "SkooveCriticalSans",
        }
        for record in font["name"].names:
            if record.nameID in names:
                record.string = names[record.nameID]
        font.save(destination)


if __name__ == "__main__":
    for face in SOURCES:
        subset_face(*face)
