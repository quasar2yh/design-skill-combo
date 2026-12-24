"""Build the single-file deck: subset Wanted Sans to the glyphs used, inline font + image as base64."""
import base64, io, re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = Path(sys.argv[1])
src = (ROOT / 'src' / 'deck.src.html').read_text(encoding='utf-8')

chars = set(src) | set(''.join(chr(c) for c in range(0x20, 0x7f))) | set('–—·•→←↑↓…“”‘’%')
chars |= set('월화수목금토일단계없음다음장마지막입니다경과발표자노트')
text = ''.join(sorted(c for c in chars if c.isprintable()))

faces = []
for weight, name in [(500, 'Medium'), (600, 'SemiBold'), (700, 'Bold'), (800, 'ExtraBold')]:
    f = FONTS / f'WantedSans-{name}.otf'
    if not f.exists():
        f = FONTS / 'WantedSans-Regular.otf' if weight == 500 else f
    opts = subset.Options(); opts.flavor = 'woff'; opts.layout_features = ['*']; opts.name_IDs = ['*']
    font = TTFont(str(f))
    s = subset.Subsetter(opts); s.populate(text=text); s.subset(font)
    buf = io.BytesIO(); font.flavor = 'woff'; font.save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode()
    faces.append(f'@font-face{{font-family:"Wanted Sans";font-weight:{weight};font-style:normal;font-display:block;src:url(data:font/woff;base64,{b64}) format("woff")}}')
    print(f'{name}: {len(buf.getvalue())//1024} KB')
# weight 400 maps onto Medium file as well
faces.append(faces[0].replace('font-weight:500', 'font-weight:400'))
out = src.replace('/*FONTS*/', '\n'.join(faces))

def img(m):
    p = ROOT / m.group(1)
    return "url('data:image/jpeg;base64," + base64.b64encode(p.read_bytes()).decode() + "')"
out = re.sub(r"url\('(assets/img/[^']+\.jpg)'\)", img, out)
dst = ROOT / '한끼배달 비즈니스 제안.html'
dst.write_text(out, encoding='utf-8')
print(dst, len(out)//1024, 'KB')
