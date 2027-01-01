from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(9000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600);g.evaluate("document.getElementById('ggn').value='house'");g.click('#GEN');g.wait_for_timeout(300);g.click('#esz [data-fm]');st=lambda:E("[fm.F.length,fm.cur,fm.ln,ak.lo,ak.M.length,!!akP].join()")
    print('nyitás',st());g.screenshot(path='i1.png');a=E("JSON.stringify(ak.M)");g.click('#fmp');g.wait_for_timeout(300);print('PLAY ugyanaz',a==E("JSON.stringify(ak.M)"),st())
    g.click('[data-fln="16"]');g.click('[data-foc="2"]');g.click('#fmg [data-ff="2"]');g.click('#fmu');print('új dallam megtartja',st(),E("fm.oc"));g.click('#fmj');print(g.inner_text('#toast'),st());print('négy külön mag',E('new Set(fm.S.map(x=>JSON.stringify(x))).size'));M=E('JSON.stringify(ak.M)');g.click('#fmu');g.click('[data-fl]');print('kedvelt vissza',M==E('JSON.stringify(ak.M)'),st());g.screenshot(path='i2.png')
    s=E("JSON.stringify(fm.seed)");g.click('#fmx');E("fmOpen()");print('újranyitva megvan',s==E("JSON.stringify(fm.seed)"),st());g.click('#fmr');g.wait_for_timeout(400)
    for t in(0,250,250,500):g.wait_for_timeout(t);g.dispatch_event('#fmb','pointerdown')
    g.wait_for_timeout(4200);print('kopogás',E("fm.rh"),st());g.click('#fmr');g.click('#fmc');print(st());g.evaluate("document.getElementById('fm').scrollTo(0,520)");g.wait_for_timeout(200);g.screenshot(path='i3.png');g.click('#fmo');g.wait_for_timeout(300);print('dalban',E("on+' '+S.rg"));print('vízszintes túllógás',g.evaluate("document.documentElement.scrollWidth"));b.close()
from PIL import Image
o=Image.new('RGB',(1170,844))
for i in range(3):o.paste(Image.open(f'i{i+1}.png').convert('RGB'),(i*390,0))
o.save('n89.png')
