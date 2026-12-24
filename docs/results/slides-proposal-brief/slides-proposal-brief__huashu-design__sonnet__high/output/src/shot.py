import sys, os
from playwright.sync_api import sync_playwright
f = os.path.abspath('hankki-biz-proposal.html').replace('\\','/')
tag = sys.argv[1] if len(sys.argv)>1 else 'a'
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    pg = b.new_page(viewport={'width':1920,'height':1080})
    errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///'+f)
    for i in range(7):
        pg.keyboard.press('Home') if i==0 else pg.keyboard.press('ArrowRight')
        pg.wait_for_timeout(6500 if i in (1,3,4,6) else 5000)
        cur = pg.inner_text('#cur')
        pg.screenshot(path=f'shots/{tag}-{i+1}.png')
        print(i+1, cur)
    print('errors', errs)
    b.close()
