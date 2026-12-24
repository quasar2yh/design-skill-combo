import re, sys, base64, urllib.request, urllib.parse, io
src = open('src/deck.src.html', encoding='utf-8').read()
# collect chars from visible text + inline script strings
chars = set(c for c in src if ord(c) > 32)
chars |= set(chr(i) for i in range(33, 127))
chars |= set('→←·×≥≤−–—…※“”‘’▶◆')
text = ''.join(sorted(chars))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'}
def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
def font_css(family_param):
    url = 'https://fonts.googleapis.com/css2?family=%s&text=%s&display=block' % (family_param, urllib.parse.quote(text))
    css = fetch(url).decode('utf-8')
    def rep(m):
        data = fetch(m.group(1))
        return 'url(data:font/woff2;base64,%s)' % base64.b64encode(data).decode()
    return re.sub(r'url\((https://[^)]+)\)', rep, css)
css = font_css('Black+Han+Sans') + '\n' + font_css('Noto+Sans+KR:wght@400;500;700')
out = src.replace('/*FONTS*/', css)
open('hankki-biz-proposal.html', 'w', encoding='utf-8').write(out)
print('built', len(out)//1024, 'KB; fonts css', len(css)//1024, 'KB; chars', len(text))
