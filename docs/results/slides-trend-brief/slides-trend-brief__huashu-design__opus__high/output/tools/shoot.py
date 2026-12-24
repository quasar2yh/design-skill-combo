import sys, os, time
from playwright.sync_api import sync_playwright
src, outdir = sys.argv[1], sys.argv[2]
os.makedirs(outdir, exist_ok=True)
url = 'file:///' + os.path.abspath(src).replace('\\', '/')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    pg.goto(url)
    pg.evaluate("localStorage.clear()")
    pg.goto(url + '#1')
    pg.wait_for_function("document.fonts.status==='loaded'")
    time.sleep(1.5)
    n = pg.evaluate("window.__deck.N")
    for i in range(n):
        pg.evaluate(f"window.__deck.go({i}, window.__deck.maxStep[{i}])")
        pg.evaluate("document.getElementById('hint').style.display='none'")
        time.sleep(1.4)
        pg.screenshot(path=os.path.join(outdir, f's{i+1}.png'))
    # overflow check: elements whose right/bottom exceed slide
    bad = pg.evaluate("""() => { const out=[]; document.querySelectorAll('.slide').forEach((s,i)=>{ s.querySelectorAll('*').forEach(e=>{ if(e.closest('.notes'))return; if(e.scrollWidth>e.clientWidth+2 && getComputedStyle(e).overflow!=='visible') out.push([i+1,e.className,'scroll']); }); }); return out.slice(0,20); }""")
    print('overflow:', bad)
    fonts = pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).filter((v,i,a)=>a.indexOf(v)===i)")
    print('fonts:', fonts[:10])
    b.close()
