#!/usr/bin/env bash
# src/deck.html → 오프라인 단일 파일 (폰트 서브셋 내장). 시스템 Chrome 필요.
set -e
cd "$(dirname "$0")"
HD="${HD:-C:/Users/user/Documents/project/design-skill-combo/.cache/plugins/huashu-design/skills/huashu-design}"
WRAP="${WRAP:-tools/chrome_wrap.py}"
OUT="2026 배달·퀵커머스 트렌드 리포트.html"
python - <<'PY'
import re,html
s=open('src/deck.html',encoding='utf-8').read()
body=s.split('<body>',1)[1]
txt=re.sub(r'<script.*?</script>','',body,flags=re.S)
txt=html.unescape(re.sub(r'<[^>]+>',' ',txt))+'←→↑↓·—–0123456789%+,.()~×발표자 노트 장'
chars=html.escape(''.join(sorted(set(txt)-set(' \n\t\r'))))
spans=''.join(f'<span style="font-family:var(--{f});font-weight:{w}">{chars}</span>' for f,w in [('serif',700),('serif',800),('sans',400),('sans',500),('sans',700)])
open('src/_glyphs.html','w',encoding='utf-8').write(s.replace('<body>','<body>\n<div id="glyphs" style="position:fixed;left:-99999px;top:0">'+spans+'</div><!--/glyphs-->',1))
PY
PYTHONPATH="$HD/scripts" PYTHONIOENCODING=utf-8 python "$WRAP" "$HD/scripts/offline.py" src/_glyphs.html -o "$OUT"
python - "$OUT" <<'PY'
import re,sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read()
s=re.sub(r'<div id="glyphs".*?<!--/glyphs-->','',s,count=1,flags=re.S)
assert 'googleapis' not in s
open(f,'w',encoding='utf-8').write(s)
PY
rm -f src/_glyphs.html
