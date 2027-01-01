from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for W in(390,1200):
        g=b.new_page(viewport={"width":W,"height":844});g.set_default_timeout(6000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>{const r=__e(x);return r instanceof Object&&!Array.isArray(r)?null:r}',x)
        g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(400);g.select_option('#glen','s');g.click('#GEN')
        for tab,id in(('dobok','dr'),('basszus','bsq'),('dallam','')):
            g.click(f'[data-tab={tab}]')
            for n,s in E("skSec().map(x=>[x.n,x.s])"):
                E(f"play({s})");g.wait_for_timeout(500);
                if id:
                    v=E(f"[...$('{id}').querySelectorAll('.gh')].map(h=>[h.style.opacity,Math.round(h.getBoundingClientRect().x)])");vv=[x for x in v if x[0]=='1'];ok=len(vv)==1 and 0<vv[0][1]<W
                    # tű és az éppen hallott lépés egyezése
                    if W==390 and n=='Drop':g.evaluate(f"document.getElementById('{id}').scrollIntoView({{block:'center'}})");g.wait_for_timeout(250);g.screenshot(path=f'n_{id}.png')
                else:ok=E("$('head').style.opacity")=='1'
                if not ok:print('NEM',W,tab,n,v if id else '')
            if id:
                sel=f'#{id} [data-j="9"]';p0=E("S.pid");was=g.locator(sel).nth(2).get_attribute('aria-pressed');g.locator(sel).nth(2).click();g.wait_for_timeout(150);print(W,tab,'lépés váltott',was!=g.locator(sel).nth(2).get_attribute('aria-pressed'),g.inner_text('#folb'));E("play(0)");g.wait_for_timeout(600);print(' szerk. után marad',E("S.pid")==p0,g.inner_text('#folb'));g.click('#undo')
        g.click('#play2');print('áll',E("[...document.querySelectorAll('.gh')].every(x=>x.style.opacity=='0')"),g.evaluate("document.documentElement.scrollWidth"))
    b.close()
