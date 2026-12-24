import sys, os, time
from playwright.sync_api import sync_playwright
src=sys.argv[1]; url='file:///'+os.path.abspath(src).replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); pg=b.new_page(viewport={'width':1366,'height':768})
    pg.goto(url); pg.evaluate("localStorage.clear()"); pg.goto(url+'#1'); time.sleep(1.5)
    seq=[]
    for i in range(6):
        pg.keyboard.press('ArrowRight'); time.sleep(0.3)
        seq.append(pg.inner_text('#cur')+':'+str(pg.evaluate("document.querySelectorAll('.slide.active .s.on').length")))
    print('after rights', seq)
    pg.keyboard.press('ArrowLeft'); time.sleep(0.3); print('after left', pg.inner_text('#cur'))
    pg.keyboard.press('n'); time.sleep(0.8); pg.screenshot(path='shots/notes-1366.png')
    pg.reload(); time.sleep(1.2); print('after reload', pg.inner_text('#cur'), pg.url[-3:])
    b.close()
