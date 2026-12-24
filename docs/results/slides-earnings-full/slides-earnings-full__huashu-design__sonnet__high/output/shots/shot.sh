#!/bin/sh
# usage: shot.sh <slide> <out>
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
F="file:///C:/Users/user/AppData/Local/Temp/design-skill-bench/slides-earnings-full__huashu-design__sonnet__high/hankki-townhall-2026h2.html"
"$EDGE" --headless=new --user-data-dir="$TMPDIR_E" --disable-gpu --hide-scrollbars --window-size=1920,1080 --virtual-time-budget=4000 --screenshot="$2" "$F?static#$1" >/dev/null 2>&1
