from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);x=b.new_context(viewport={"width":390,"height":844});g=x.new_page();g.set_default_timeout(7000);g.on("pageerror",lambda e:print("ERR",e.stack[:700]));E=lambda x:g.evaluate('x=>__e(x)',x)
    U="file://dallam/ui.html";g.goto(U,wait_until="domcontentloaded");g.wait_for_timeout(700);H=lambda:g.evaluate("document.documentElement.scrollHeight");g.screenshot(path='k1.png');print('magasság',H(),g.evaluate("document.documentElement.scrollWidth"))
    g.click('#GEN');g.wait_for_timeout(500);g.screenshot(path='k0.png');print('kezdő',g.evaluate("document.body.className"),[x for x in g.locator('#tabs a:visible').all_inner_texts()]);g.evaluate("document.getElementById('smore').click()");g.wait_for_timeout(2700);print('gen',E("on"),g.locator('#tst').is_visible(),H());sg=E("S.gid")
    g.click('[data-kezd=zero]');g.wait_for_timeout(100);print('váltásra nem változik',sg==E("S.gid"),E("on"),g.locator('#nub').inner_text(),g.locator('#nuc').is_visible());g.evaluate("scrollTo(0,0)");g.wait_for_timeout(100);g.screenshot(path='k2.png')
    g.click('#nub');g.wait_for_timeout(300);g.click('[data-nu=gen][data-t=drum]');g.click('[data-nu=gen][data-t=bass]');g.wait_for_timeout(200);z=E("S.beat.join()+S.bs.n");g.evaluate("scrollTo(0,0)");g.wait_for_timeout(2600);g.screenshot(path='k3.png')
    g.click('[data-kezd=gen]');g.click('#GEN');g.wait_for_timeout(300);print('gen közben a nulláról eltéve',E("!!nuD"),E("S.zero"));g.click('[data-kezd=zero]');print(g.locator('#nuc').is_visible());g.click('#nuc');g.wait_for_timeout(300);print('folytatás azonos',z==E("S.beat.join()+S.bs.n"),E("S.zero"),E("kmM"),g.locator('.nus.ok').count())
    g.click('[data-nu=own][data-t=acc]');g.wait_for_timeout(400);print('akkord nyílik',g.evaluate("document.getElementById('akk').open"),g.locator('#cgen').is_visible())
    g.click('[data-kezd=jam]');g.evaluate("scrollTo(0,0)");g.wait_for_timeout(2600);g.screenshot(path='k4.png');g.click('#kp_jam details > summary');g.click('#kjam');g.click('#jpo');g.click('#jpx')
    n=0
    for i in range(g.locator('details.ac > summary').count()):
        d=g.locator('details.ac').nth(i)
        if d.is_visible() and not d.evaluate('e=>e.open'):d.locator('> summary').click();n+=1
    print('nyitva',n,H(),g.evaluate("document.documentElement.scrollWidth"));g.reload(wait_until="domcontentloaded");g.wait_for_timeout(600);print('emlékszik',E("kmM"),E("!!nuD"))
    g.click('[data-kezd=gen]');g.click('#GEN');g.wait_for_timeout(2700);g.evaluate("document.getElementById('now').scrollIntoView();scrollBy(0,-155)");g.wait_for_timeout(200);g.screenshot(path='k5.png')
    g.evaluate("document.querySelector('[data-vw=\"1\"]').click()");g.wait_for_timeout(200);print('egyszerű',H(),[t for t in g.locator('details.ac > summary b').all_inner_texts() if t]);g.set_viewport_size({"width":1200,"height":800});g.evaluate("scrollTo(0,0)");g.wait_for_timeout(200);g.screenshot(path='k6.png');b.close()
