from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);x=b.new_context(viewport={"width":390,"height":844},has_touch=True);g=x.new_page();g.set_default_timeout(15000);g.on("pageerror",lambda e:print("ERR",e.stack[:700]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(500);g.evaluate("document.getElementById('ggn').value='house'");g.click('#GEN');g.wait_for_timeout(1500);g.click('#jpo');g.wait_for_timeout(200)
    hit=lambda k:g.locator(f'[data-jp={k}]').dispatch_event('pointerdown')
    def at(n):  # vár a felvétel n. lépéséig
        g.wait_for_function('n=>{const r=__e("LPR&&(ac.currentTime-LPR.t0)/st()");return r===null||r>=n}',arg=n-.35,polling=8)
    # 1. dobréteg
    g.click('#lpb');print(g.inner_text('#jps'));
    for s,k in[(0,'d1'),(4,'dp2'),(9,'dp2'),(16,'d1'),(27,'dg')]:at(s);hit(k)
    g.screenshot(path='r1.png');g.wait_for_function('__e("!LPR")');print('dobréteg',E("JSON.stringify(layN()[0].E)"),g.inner_text('#toast'),E("on"),g.inner_text('#lpl'))
    g.click('[data-jm=acc]');g.click('#lpb')
    for s,k in[(0,'a00'),(8,'a30'),(16,'a51')]:at(s);hit(k)
    g.wait_for_function('__e("!LPR")');g.click('[data-jm=mel]');g.click('#lpb')
    for s,k in[(0,'n4'),(2,'n5'),(5,'n7'),(12,'n6')]:at(s);hit(k)
    g.wait_for_function('__e("!LPR")');print(E("JSON.stringify(layN().map(x=>[x.name,x.E]))"));g.screenshot(path='r2.png')
    # rétegek hangja: offline
    print('hang',E("0") if False else g.evaluate("""async()=>__e(`(async()=>{const o=[];for(const l of layN()){const k={t:l.id,p:S.pid,s:0,l:4,o:0},[L]=await mxRender([k],0,32,1);let e=0;for(const v of L)e+=v*v;o.push(+(10*Math.log10(e/L.length)).toFixed(1))}return o})()`)"""))
    print('midi',E("(()=>{S.solo=[layN()[2].id];const n=midiBytes().length;S.solo=[];return n})()"))
    t=E("layN()[1].id");g.click(f'[data-ly={t}]');print('némít',E(f"S['{t}']"));g.click(f'[data-ly={t}]');g.click('#lpz');g.wait_for_timeout(200);print('törlés',E("layN().length"));g.click('#jpx');g.click('#undo');g.wait_for_timeout(300);print('vissza',E("layN().length"),E("on"));g.click('#jpo')
    # kérdezz-felelek
    g.click('[data-jm=mel]');g.click('#jpc');g.wait_for_function('__e("cqG()")<1.5&&__e("cqG()")>=0',polling=10)
    for s,k in[(2,'n4'),(4,'n5'),(6,'n7'),(10,'n8')]:
        g.wait_for_function('s=>__e("cqG()")>=s-.4',arg=s,polling=8);hit(k)
    g.wait_for_function('__e("cqG()")>=18',polling=10);print('kérdés',E("JSON.stringify(cqN)"),'válasz',E("JSON.stringify(cqA)"),g.inner_text('#jps'));g.screenshot(path='r3.png');g.wait_for_function('__e("!!cqL")');g.wait_for_timeout(300);g.click('#jpk');g.wait_for_timeout(200);print('megtart',E("JSON.stringify(layN().slice(-1)[0].E)"),E("cqOn"))
    bad=E("""(()=>{let b=0,c=0;for(let i=0;i<400;i++){cqN=Array.from({length:rnd(9)},()=>[rnd(32)/2,rnd(16)]);const A=cqMake(16+32*rnd(10));if(!A.length||A.some(([s,i,l])=>!(s>=0&&s<16&&i>=0&&i<16&&l>0)))b++;c+=A.length}cqN=[];return[b,c/400]})()""");print('400 válasz, hibás:',bad)
    # jelenetek
    g.click('[data-jm=sc]');md=E("S.mode")
    for i in(0,2,6):
        hit('s%d'%i);g.wait_for_timeout(120);a=g.inner_text('#jps');g.wait_for_function('i=>__e("scN")==i',arg=i);g.wait_for_timeout(350);print(a,'->',g.inner_text('#jps'),E("[S.mode,S.parts.find(p=>p.id==S.pid).name,scL.map(k=>k.t).join()].join('; ')"))
        if i==2:g.wait_for_timeout(300);g.screenshot(path='r4.png')
        g.wait_for_timeout(5000)
    g.wait_for_function('__e("scN")==7',timeout=20000);g.wait_for_timeout(4500);print('napló',E("scLog.map(x=>x.n).join('')"),g.inner_text('#jpk'));n=E("S.parts.length");g.click('#jpk');g.wait_for_timeout(500);print(g.inner_text('#toast'),E("on"),E("S.mode"),E("S.sec.map(x=>x.n+x.l).join()"));print(E("S.clips.map(k=>k.t+':'+k.s+'+'+k.l+'/'+(k.o||0)).join(' ')"));print('hossz',E("lenOf('song')/8"),E("GH.length"),g.evaluate("document.documentElement.scrollWidth"))
    # stop után visszaáll a dal; állásból indított jelenet
    g.click('#jpo');g.click('#jpp');g.wait_for_timeout(100);g.click('[data-jm=sc]');hit('s5');g.wait_for_timeout(400);print('állásból',E("[on,scN,S.mode].join()"));g.click('#jpp');g.wait_for_timeout(100);print('stop',E("[on,scN,S.mode].join()"))
    g.set_viewport_size({"width":360,"height":640});g.wait_for_timeout(200);g.screenshot(path='r5.png');g.click('#jpx');g.click('[data-tab=mixer]');g.wait_for_timeout(200);g.click('[data-tab=dalok]');g.click('[data-tab=kezdes]');g.reload(wait_until="domcontentloaded");g.wait_for_timeout(500);print('újratöltés',E("layN().map(x=>x.name).join()"));g.click('#GEN');g.wait_for_timeout(200);print(E("layN().length"));b.close()
from PIL import Image
o=Image.new('RGB',(1950,844))
for i in range(5):o.paste(Image.open(f'r{i+1}.png').convert('RGB'),(i*390,0))
o.save('n.png')
