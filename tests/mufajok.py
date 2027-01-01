from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(60000);g.on("pageerror",lambda e:print("ERR",e.stack[:300]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600);V=g.evaluate("[...ggn.options].map(o=>o.value)");print(V)
    for v in V:
        g.evaluate("v=>{ggn.value=v}",v);c={}
        for i in range(12):
            g.evaluate("GEN.click()");k=E("S.inst+'/'+(S.uacc?'my':S.ainst)");c[k]=c.get(k,0)+1
        print(v,E("S.gb+' '+S.style"),c)
    b.close()
