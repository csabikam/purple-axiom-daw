from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600);E("fmOpen()");E("fmPick(1)");g.click('#fmw');s=E("JSON.stringify(fm.S[1])");E("fmClose()");E("fmQ.t=0");g.wait_for_selector('#fmq:not([hidden])');g.click('[data-q=n]');g.wait_for_timeout(300);print('nem emlékszem:',g.inner_text('#toast'),s==E("JSON.stringify(fm.S[1])"),E("[fm.cur,fm.L.length,!!akP].join()"));b.close()
