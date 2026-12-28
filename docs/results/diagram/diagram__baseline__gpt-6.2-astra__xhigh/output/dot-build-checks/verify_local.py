from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright
from PIL import Image

root = Path.cwd()
text = (root/'index.html').read_text(encoding='utf-8')
assert all(s in text for s in ['한끼배달','가게 사장님 태블릿','서비스별'][:2])
assert '\ufffd' not in text
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe',headless=True,args=['--disable-gpu','--disable-breakpad','--no-first-run'])
    page = browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
    errors = []
    remote = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('request',lambda req: remote.append(req.url) if req.url.startswith(('http:','https:')) else None)
    page.goto((root/'index.html').as_uri(),wait_until='networkidle')
    assert page.locator('.component').count()==23,page.locator('.component').count()
    page.screenshot(path='.preview.png',full_page=True)
    # Component labels and topic tags must fit within their parent cards.
    outside=page.locator('.component').evaluate_all('''nodes=>nodes.flatMap(n=>{const f=n.querySelector(".frame").getBBox();return [...n.querySelectorAll("text")].filter(t=>{const b=t.getBBox();return b.x<f.x || b.x+b.width>f.x+f.width || b.y<f.y || b.y+b.height>f.y+f.height}).map(t=>[n.dataset.key,t.textContent])})''')
    assert not outside,outside
    for i in range(1,8):
        page.locator(f'[data-step="{i}"]').click()
        assert page.locator('#index').inner_text()==str(i).zfill(2)
        assert page.locator('#board').get_attribute('data-mode')=='normal'
    page.locator('#prev').click()
    assert page.locator('#index').inner_text()=='06'
    page.locator('button[data-mode="fail"]').click()
    for i in range(1,3):
        page.locator(f'[data-failure="{i}"]').click()
        assert page.locator('#index').inner_text()=='F'+str(i)
    page.locator('[data-key="f2"]').click()
    assert page.locator('dialog').is_visible()
    page.keyboard.press('Escape')
    assert not page.locator('dialog').is_visible()
    page.locator('button[data-mode="all"]').click()
    page.locator('#zplus').click()
    assert page.locator('#zreset').inner_text()=='125%'
    assert page.locator('#viewport').evaluate('n=>n.scrollWidth>n.clientWidth')
    page.locator('#zreset').click()
    assert page.locator('#zreset').inner_text()=='100%'
    page.locator('#full').click()
    assert page.evaluate('!!document.fullscreenElement')
    page.locator('#full').click()
    assert not page.evaluate('!!document.fullscreenElement')
    page.pdf(path='.print-check.pdf',prefer_css_page_size=True)
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path='.mobile.png')
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
    assert page.locator('#viewport').evaluate('n=>n.scrollWidth>n.clientWidth')
    page.locator('[data-step="7"]').click()
    assert page.locator('#index').inner_text()=='07'
    page.locator('button[data-mode="all"]').click()
    print({'nodes':page.locator('.component').count(),'topical_steps':7,'bad_labels':outside,'script_errors':errors,'network_requests':remote,'file_bytes':len(text.encode())})
    assert not errors and not remote
    browser.close()
