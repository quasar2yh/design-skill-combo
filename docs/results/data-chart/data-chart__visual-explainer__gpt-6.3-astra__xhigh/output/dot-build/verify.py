from pathlib import Path
from decimal import Decimal as D
import xml.etree.ElementTree as E
import re
from base64 import b64decode,b64encode
from io import BytesIO
from fontTools.ttLib import TTFont
from html.parser import HTMLParser

p=Path("hankki-settlement-2026-11.html")
s=p.read_text(encoding="utf8")
source=Path("source/hankki-settlement-2026-11.src.html").read_text(encoding="utf8")
assert "한끼배달" in s and "2026년 11월" in s and "�" not in s
assert s.count("<figure ")==2 and s.count("<figcaption ")==2
expected={'total':('고객 결제 총액',520),'food':('음식값',420),'tip':('배달팁',100),'shop':('가게 정산',357),'broker':('중개 수수료',63),'ops':('배달 운영비',15),'rider':('라이더 지급',85),'platform':('플랫폼 몫',78),'pg':('결제 대행 수수료',16),'promo':('쿠폰·프로모션 비용',29),'server':('서버·운영',18),'profit':('영업이익',15)}
for version,dim,scale in [('wide',1,D('0.45')),('small',0,D('0.50'))]:
    tags=re.findall(r'<svg class="sankey '+version+r'"[^>]*>.*?</svg>',s,re.S)
    assert len(tags)==1
    tag=E.fromstring(tags[0])
    seen=set()
    flows=set()
    gates=set()
    amounts={}
    for g in tag.findall('g'):
        k=g.get('data-part')
        name,v=expected[k]
        if g.get('role')=='img':
            z=g.get('aria-label')
            assert z==name+' '+format(v/10,'.1f')+'억 원',z
            assert k not in seen
            seen.add(k)
            val=g.find('.//tspan[@data-money="'+k+'"]').text
            assert val==format(v/10,'.1f')
            amounts[k]=D(val)
        for path in g.findall('path[@class="stream"]'):
            assert k not in flows
            flows.add(k)
            assert D(path.get("data-value"))*10==v
            args=[D(num) for num in re.findall(r'-?\d+(?:\.\d+)?',path.get("d"))]
            assert len(args)==16
            for j in range(4):
                assert args[(7-j)*2+dim]-args[j*2+dim]==v*scale,(k,j)
                assert args[(7-j)*2+1-dim]==args[j*2+1-dim]
        for node in g.findall('rect[@class="gate"]'):
            gates.add(k)
            assert D(node.get(['width','height'][dim]))==v*scale,(k,v)
    assert seen==set(expected)
    assert flows==seen-{'total','platform'}
    assert gates==seen-{'broker','ops'}
    for parent,children in [('total','food tip'),('food','shop broker'),('tip','ops rider'),('platform','broker ops'),('platform','pg promo server profit'),('total','shop rider pg promo server profit')]:
        assert amounts[parent]==sum(amounts[i] for i in children.split())
    assert amounts['shop']+amounts['rider']==D('44.2')==D('0.85')*amounts['total']
    print(version, 'verified',len(seen),'labeled nodes,',len(flows),'exact path widths,',len(gates),'node sizes and six payment reconciliations')
ranking=re.findall(r'<div class="district">.*?</div>',s)
assert len(ranking)==5
acc=0
for row,(loc,n) in zip(ranking,[('마포',142),('강남',128),('송파',96),('성동',81),('관악',73)]):
    district=E.fromstring(row)
    assert district.find('span').text==loc
    assert district.find("strong").text==format(n/10,'.1f')
    assert district.find('span[@class="pct"]').text==format(n/520*100,'.1f')+'%'
    width=district.find('.//span[@class="bar"]').get("style").split(':')[1].strip('%')
    assert abs(float(width)-100*n/150)<0.000051
    acc+=n
assert acc==expected['total'][1]==520
assert 'id="sum">52.0' in s and 'id="gap">0.0' in s
print("Five districts:",acc/10,"억 원, difference 0.0억 원. Labels, bars and percent values verified.")
font=TTFont(BytesIO(b64decode(re.search(r"data:font/woff;base64,([a-zA-Z0-9=+/]+)",s)[1])))
chars=set(re.findall('[가-힣]',source))
assert all(ord(ch) in font.getBestCmap() for ch in chars)
print('Korean glyphs:',len(chars),'UTF-8 verified')
logo=re.search('<svg class="brandmark".*?</svg>',source,re.S)[0].replace('class="brandmark"','xmlns="http://www.w3.org/2000/svg"')
favicon='<link rel="icon" href="data:image/svg+xml;base64,'+b64encode(logo.encode()).decode()+'">'
s=re.sub(r'<link\b[^>]*https://fonts\.(?:googleapis|gstatic)\.com[^>]*>','',s)
s=re.sub(r'<link rel="icon"[^>]*>',favicon,s)
class Verify(HTMLParser):
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        for prop in ('href','src'):
            url=a.get(prop)
            if url:assert url.startswith(('data:','#')),(tag,url[:80])
Verify().feed(s)
assert 'fonts.googleapis.com' not in s and 'fonts.gstatic.com' not in s
assert not re.search(r'url\(["\']?https?://',s)
assert re.search(r'<meta charset="utf-8"',s,re.I)
assert re.search('<script>(.*?)</script>',source,re.S)[1] in s
p.write_bytes(s.encode('utf8'))
assert s==p.read_bytes().decode('utf8')
print('Self-contained:',p,p.stat().st_size,'bytes')
