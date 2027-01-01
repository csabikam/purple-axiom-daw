from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(7000);g.on("pageerror",lambda e:print("ERR",e.stack[:500]));g.goto(KEZDO,wait_until="domcontentloaded");g.wait_for_timeout(700)
    for i,m in enumerate(('gen','zero','jam')):
        g.click(f'[data-kezd={m}]');g.evaluate("scrollTo(0,0)");g.wait_for_timeout(150);g.screenshot(path=f'g{i+1}.png')
        for s,d in(('[data-fm]','fm'),('[data-ak]','ak'),('[data-hm]','hm'),('[data-en]','en'),('#jpe','jp'),('#brk','br'),('[data-lq]','lq'),('[data-ko]','ko'),('[data-hm=p]','hm')):
            g.click('#esz '+s);g.wait_for_timeout(120);assert not g.evaluate(f"document.getElementById('{d}').hidden"),(m,d);g.evaluate("__e('fmClose(),akClose(),hmClose(),enClose(),jpClose(),brClose(),lqClose(),koClose()')")
        print(m,'mind a 9 nyílik, y =',round(g.locator('#esz').bounding_box()['y']))
    g.reload(wait_until="domcontentloaded");g.wait_for_timeout(600);print('újratöltve',g.locator('#kp_jam #esz').count(),g.evaluate("document.documentElement.scrollWidth"));b.close()
from PIL import Image
o=Image.new('RGB',(1170,844))
for i in range(3):o.paste(Image.open(f'g{i+1}.png').convert('RGB'),(i*390,0))
o.save('n.png')
