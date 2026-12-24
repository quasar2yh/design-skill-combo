#!/bin/bash
# usage: shoot.sh <prefix> "1.0 2.4 ..."
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
F="$(cygpath -m "$PWD/한끼배달 비즈니스 제안.html")"
for st in $2; do
  "$CH" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1920,1080 \
    --virtual-time-budget=4000 --screenshot="$(cygpath -w "$PWD/shots/$1-$st.png")" "file:///$F?static#$st" >/dev/null 2>&1
done
ls shots | grep "^$1-"
