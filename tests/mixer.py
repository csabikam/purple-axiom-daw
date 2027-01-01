from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(8000);g.on("pageerror",lambda e:print("ERR",e.stack[:500]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(500);g.click('#GEN');g.wait_for_timeout(500);g.click('[data-tab=mixer]');g.evaluate("scrollTo(0,0)");g.wait_for_timeout(300);g.screenshot(path='m1.png')
    g.click('#vmb');g.wait_for_timeout(500);g.screenshot(path='m2.png');q=g.locator('#vmel').bounding_box();g.mouse.click(q['x']+q['width']*.25,q['y']+q['height']/2);g.wait_for_timeout(100);print('hangerő',E("S.mix.mel"),g.inner_text('#omel'));g.click('#mel');print('némít',E("S.mel"));g.click('#mel');g.click('#sbass');print('szóló',E("S.solo.join()"));g.click('#sbass')
    print('mérő',g.evaluate("document.getElementById('mdrum').style.transform"),'szél',g.evaluate("document.documentElement.scrollWidth"),g.evaluate("[...document.querySelectorAll('#mix button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)"))
    g.evaluate("document.getElementById('stmaster').scrollIntoView({block:'center'})");g.wait_for_timeout(300);g.screenshot(path='m3.png');g.click('[data-fxb=master]');g.wait_for_timeout(200);print(E("S.sel"));g.reload(wait_until="domcontentloaded");g.wait_for_timeout(600);print('emlékszik',E("vm"));g.set_viewport_size({"width":360,"height":844});g.evaluate("scrollTo(0,0)");g.wait_for_timeout(200);g.screenshot(path='m4.png');print(g.evaluate("document.documentElement.scrollWidth"));g.click('#vmb');g.wait_for_timeout(200);g.set_viewport_size({"width":390,"height":844});g.evaluate("scrollTo(0,0)");g.wait_for_timeout(200);g.screenshot(path='m5.png');b.close()
from PIL import Image
o=Image.new('RGB',(1950,844))
for i in range(5):o.paste(Image.open(f'm{i+1}.png').convert('RGB'),(i*390,0))
o.save('n.png')
