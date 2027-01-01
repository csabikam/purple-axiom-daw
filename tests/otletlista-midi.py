from kozos import *
from playwright.sync_api import sync_playwright
import io,zipfile
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844},accept_downloads=True);g.set_default_timeout(9000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600);g.evaluate("document.getElementById('ggn').value='house'");g.click('#GEN');g.click('#esz [data-fm]')
    g.click('[data-fln="16"]');g.click('#fme');g.wait_for_timeout(200);print(g.inner_text('#toast'),'|',g.inner_text('#fmi').split('\n'));g.click('#fmu');g.click('#fme');print('db',g.locator('#fmi .lbi').count())
    cur=E("JSON.stringify([ak.key,ak.C,ak.M])");g.locator('[data-fi]').nth(1).click();g.wait_for_timeout(300);print('szól',g.locator('[data-fi]').nth(1).inner_text(),E("JSON.stringify(ak.M)==JSON.stringify(akI[1].M)"));g.locator('[data-fi]').nth(1).click();print('leállt',E("!akP"),cur==E("JSON.stringify([ak.key,ak.C,ak.M])"))
    g.locator('[data-fi]').nth(1).click();g.click('[data-ff="1"]');g.wait_for_timeout(200);print('visszaállt',E("!fmRe&&JSON.stringify(ak.M)==JSON.stringify(fm.F[1])"))
    with g.expect_download() as d:g.locator('#fmi [data-im]').first.click()
    f=d.value;open('o.mid','wb').write(open(f.path(),'rb').read());print(f.suggested_filename,g.inner_text('#toast'))
    print('visszaolvasva',E("(()=>{const T=midiRead(akMidi(akI[0]).buffer);return JSON.stringify(T.map(t=>[t.name,t.N.length,Math.max(...t.N.map(n=>n.t+n.l)).toFixed(1)]))+' dallam egyezik: '+(akI[0].M.length==T[0].N.length)})()"))
    g.evaluate("document.getElementById('fmi').scrollIntoView({block:'center'})");g.wait_for_timeout(300);g.screenshot(path='i1.png')
    g.locator('#fmi [data-id]').nth(1).click();g.locator('#fmi [data-id]').nth(1).click();print('törlés után',g.locator('#fmi .lbi').count());g.locator('#fmi [data-iu]').first.click();g.wait_for_timeout(400);print('dalba',g.inner_text('#toast'),E("on+' '+fmRe"));g.click('#play2')
    E("akOpen()");g.evaluate("document.getElementById('aki').scrollIntoView({block:'center'})");g.wait_for_timeout(200);g.screenshot(path='i2.png')
    with g.expect_download() as d:g.click('#aki [data-im]')
    print('kereső MIDI',d.value.suggested_filename);b.close()
from PIL import Image
o=Image.new('RGB',(780,844))
for i in range(2):o.paste(Image.open(f'i{i+1}.png').convert('RGB'),(i*390,0))
o.save('n91.png')
