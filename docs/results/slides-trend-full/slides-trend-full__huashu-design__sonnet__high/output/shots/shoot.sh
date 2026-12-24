#!/bin/bash
# usage: shoot.sh <prefix> [file]
cd "C:/Users/user/AppData/Local/Temp/design-skill-bench/slides-trend-full__huashu-design__sonnet__high"
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
FILE="${2:-한끼배달_2026_배달_퀵커머스_트렌드.html}"
F="file:///C:/Users/user/AppData/Local/Temp/design-skill-bench/slides-trend-full__huashu-design__sonnet__high/$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$FILE")"
for i in 1 2 3 4 5 6 7; do
 "$CH" --headless=new --disable-gpu --hide-scrollbars --window-size=1920,1136 --virtual-time-budget=9000 --screenshot="$PWD/shots/$1_$i.png" "$F#$i" >/dev/null 2>&1
done
ls shots
