import os
from playwright.sync_api import sync_playwright
f='file:///'+os.path.abspath('hankki-biz-proposal.html').replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.goto(f+'#5'); pg.wait_for_timeout(1400); pg.screenshot(path='shots/c-anim-1.png')
    pg.wait_for_timeout(1800); pg.screenshot(path='shots/c-anim-2.png')
    pg.keyboard.press('n'); pg.wait_for_timeout(5000); pg.screenshot(path='shots/c-notes.png')
    # nav tests
    pg.keyboard.press('ArrowRight'); print('after right', pg.inner_text('#cur'))
    pg.keyboard.press('ArrowLeft'); pg.keyboard.press('ArrowLeft'); print('after 2 left', pg.inner_text('#cur'))
    pg.keyboard.press('End'); print('end', pg.inner_text('#cur')); pg.keyboard.press('ArrowRight'); print('beyond', pg.inner_text('#cur'))
    pg.reload(); pg.wait_for_timeout(500); print('reload hash', pg.inner_text('#cur'))
    b.close()
