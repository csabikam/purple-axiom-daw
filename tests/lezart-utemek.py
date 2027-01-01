from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(9000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600);g.evaluate("document.getElementById('ggn').value='house'");g.click('#GEN');g.click('#esz [data-fm]')
    B=lambda i:E("JSON.stringify(Array.from({length:fm.ln},(_,b)=>inAK(()=>fm.F[%d].filter(x=>x.s>>3==b).map(x=>[x.s&7,midi(x.r),x.l]))))"%i)
    import json
    g.click('#fmp');g.click('[data-fb="0"]');g.click('[data-fb="2"]');g.wait_for_timeout(200);print('szól közben',E("!!akP"));g.evaluate("document.getElementById('fmg').scrollIntoView({block:'center'})");g.wait_for_timeout(300);g.screenshot(path='i1.png')
    a=json.loads(B(0));o=json.loads(B(1));ch=[0]*4;oth=0
    for k in range(12):
        g.click('#fmu');n=json.loads(B(0))
        for q in range(4):ch[q]+=n[q]!=a[q]
        oth+=json.loads(B(1))!=o
    print('változott ütemenként 12-ből (0. és 2. zárt):',ch,'másik dallam:',oth)
    g.click('[data-fb="0"]');g.click('#fmu');print('kinyitva változik',json.loads(B(0))[0]!=a[0],'zárt marad',json.loads(B(0))[2]==a[2])
    for s in('#fm1','#fm3'):g.evaluate("s=>{const e=document.querySelector(s);e.value=90;e.dispatchEvent(new Event('input',{bubbles:true}))}",s)
    print('csúszka után zárt',json.loads(B(0))[2]==a[2]);g.click('[data-foc="3"]');print('3 oktáv',json.loads(B(0))[2]==a[2]);g.click('[data-foc="2"]');print('2 oktáv',json.loads(B(0))[2]==a[2]);g.click('[data-fln="32"]');g.click('#fmu');print('32 ütem',json.loads(B(0))[2]==a[2]);g.click('[data-fb="20"]');g.click('[data-fb="21"]');g.evaluate("document.getElementById('fmg').scrollIntoView()");g.evaluate("document.getElementById('fm').scrollBy(0,-90)");g.wait_for_timeout(200);g.screenshot(path='i2.png')
    c0=E("ak.C.join()");g.click('#fmc');print('akkordok',c0,E("ak.C.join()"),'zárt',json.loads(B(0))[2]==a[2])
    m=E("JSON.stringify(ak.M)");g.click('#fmj');g.click('#fmu');g.click('[data-fl]');print('tetszett vissza',m==E("JSON.stringify(ak.M)"))
    g.click('[data-fln="4"]');g.click('[data-fk="1"]');x=B(1);g.click('#fmu');print('mind zárva marad',x==B(1));
    for i in(0,2,3):g.click(f'[data-fk="{i}"]')
    x=B(3);g.click('#fmu');print(g.inner_text('#toast'),x==B(3));g.click('[data-fk="1"]');g.click('#fmu');print('fk1 nyitva',E("Object.keys(fm.K[1]).length"))
    print('érvényes',E("""(()=>{const bad=[];for(const k of Object.keys(SC))for(const oc of[1,2,3]){fm.oc=oc;const e=$('fmk2');e.value=k;e.onchange({target:e});fm.K=fm.K.map(()=>({}));fmLock(0,1);fmLock(2,3);fmNext();const R=inAK(()=>rows());fm.F.forEach((N,i)=>{if(N.some(x=>!(x.r>=0&&x.r<R&&x.l>0))||new Set(N.map(x=>x.s)).size!=N.length)bad.push(k+oc+i)})}return bad.join()||'mind'})()"""))
    t=g.evaluate("()=>{const a=performance.now();__e('fmNext()');return performance.now()-a}");print('ms',round(t));g.click('#fmo');g.wait_for_timeout(300);print('dalba',E("on"),'szélesség',g.evaluate("document.documentElement.scrollWidth"));b.close()
from PIL import Image
o=Image.new('RGB',(780,844))
for i in range(2):o.paste(Image.open(f'i{i+1}.png').convert('RGB'),(i*390,0))
o.save('n92.png')
