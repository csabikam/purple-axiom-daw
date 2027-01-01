from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(7000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(KEZDO,wait_until="domcontentloaded");g.wait_for_timeout(700);g.screenshot(path='u1.png');g.click('#utb');g.wait_for_timeout(200);g.screenshot(path='u2.png');print('kiemelés eltűnt',not g.evaluate("document.getElementById('utb').classList.contains('new')"))
    g.evaluate("document.getElementById('utf').scrollIntoView()");g.evaluate("document.getElementById('ut').scrollBy(0,-90)");g.wait_for_timeout(100);g.screenshot(path='u3.png');g.click('#utx')
    for i in range(g.evaluate("document.querySelectorAll('#utl details').length")):
        g.evaluate("scrollTo(0,0)");E("go('kezdes')");g.wait_for_timeout(80);E("utOpen()");d=g.locator('#utl details').nth(i)
        if i:d.locator('summary').click()
        t=d.locator('b').inner_text();d.locator('button').click();g.wait_for_timeout(250)
        print(t,'->',g.evaluate("location.hash"),g.evaluate("[...document.querySelectorAll('[role=dialog]')].filter(x=>!x.hidden).map(x=>x.id).join()"),g.evaluate("(()=>{const e=document.querySelector('.utp');return e?e.id+' '+Math.round(e.getBoundingClientRect().top):''})()"),g.evaluate("Math.round(scrollY)"))
        if i==5:g.screenshot(path='u4.png')
        E("fmClose(),enClose(),hmClose(),akClose(),jpClose(),brClose(),lqClose(),koClose()")
    print(g.evaluate("document.documentElement.scrollWidth"),g.evaluate("document.getElementById('ut').scrollWidth"));b.close()
from PIL import Image
o=Image.new('RGB',(1560,844))
for i in range(4):o.paste(Image.open(f'u{i+1}.png').convert('RGB'),(i*390,0))
o.save('n.png')
