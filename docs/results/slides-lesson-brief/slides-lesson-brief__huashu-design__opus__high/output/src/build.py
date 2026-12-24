"""Build the single-file deck: subset fonts to the characters used, inline fonts + images as base64.

usage: python src/build.py <font_dir>
font_dir must contain IBMPlexSansKR-{Regular,SemiBold,Bold}.ttf (OFL, github.com/google/fonts/ofl/ibmplexsanskr).
Hanja glyphs come from Noto Serif KR (OFL), C:/Windows/Fonts/NotoSerifKR-VF.ttf.
"""
import base64, io, pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "deck.src.html"
OUT = ROOT / "광합성_중2_과학_슬라이드.html"
font_dir = pathlib.Path(sys.argv[1])

html = SRC.read_text(encoding="utf-8")
chars = set(html) | set(chr(c) for c in range(0x20, 0x7F))
chars |= set("’‘“”·…→←")


def subset_b64(path, text, hanja=False):
    opts = subset.Options()
    opts.flavor = "woff"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    f = TTFont(str(path))
    s = subset.Subsetter(opts)
    s.populate(text="".join(text))
    s.subset(f)
    buf = io.BytesIO()
    f.flavor = "woff"
    f.save(buf)
    data = buf.getvalue()
    print(f"{path.name}: {len(data)//1024} KB")
    return "data:font/woff;base64," + base64.b64encode(data).decode()


def img_b64(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


rep = {
    "{{FONT_400}}": subset_b64(font_dir / "IBMPlexSansKR-Regular.ttf", chars),
    "{{FONT_600}}": subset_b64(font_dir / "IBMPlexSansKR-SemiBold.ttf", chars),
    "{{FONT_700}}": subset_b64(font_dir / "IBMPlexSansKR-Bold.ttf", chars),
    "{{FONT_HANJA}}": subset_b64(pathlib.Path("C:/Windows/Fonts/NotoSerifKR-VF.ttf"), set("光合成")),
    "{{IMG_LEAF}}": img_b64(ROOT / "assets/img/cover_leaf.jpg", "image/jpeg"),
    "{{IMG_CELLS}}": img_b64(ROOT / "assets/img/cells.jpg", "image/jpeg"),
}
for k, v in rep.items():
    html = html.replace(k, v)
OUT.write_text(html, encoding="utf-8")
print("wrote", OUT, f"{OUT.stat().st_size//1024} KB")
