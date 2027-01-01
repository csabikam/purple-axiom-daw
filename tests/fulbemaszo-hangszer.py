from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(9000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600);g.evaluate("document.getElementById('ggn').value='house'");g.click('#GEN');g.wait_for_timeout(300);print('dal hangja előtte',E("S.inst+' '+S.sns.mel+' '+S.sn"))
    g.click('#esz [data-fm]');print('lista',g.evaluate("[fmh1.value,fmh1.options.length,fmu.textContent]"));g.click('#fmu');g.wait_for_timeout(600);g.screenshot(path='i1.png')
    a=E("JSON.stringify(fm.seed)");g.click('#fmu');print('új ötlet más',a!=E("JSON.stringify(fm.seed)"))
    S=set()
    for i in range(12):g.click('#fmh2');g.wait_for_timeout(60);S.add(g.evaluate("fmh1.selectedOptions[0].text"))
    print(len(S),S);s0=E("JSON.stringify(fm.seed)");g.select_option('#fmk1','7');print('hangnem',E("ak.key+' '+(JSON.stringify(fm.seed)==`%s`)"%s0),g.inner_text('#fmk'))
    print('skálák',E("""(()=>{const bad=[];for(const k of Object.keys(SC))for(let q=0;q<4;q++){const e=$('fmk2');e.value=k;if(e.value!=k){bad.push(k+'?');break}e.onchange({target:e});if(q%2)fmLike();const R=inAK(()=>rows());for(const N of[ak.M,...fm.F])if(!N.length||N.some(x=>!(x.r>=0&&x.r<R&&x.l>0)))bad.push(k+q)}return Object.keys(SC).length+' rossz: '+bad})()"""))
    g.select_option('#fmk2','minor');g.click('#fmj');g.select_option('#fmh1','c:3:3');g.wait_for_timeout(300);g.evaluate("fm.scrollTo(0,0)") if 0 else None;g.click('#fme');print('ötlet',E("akI[0].sd"));g.click('#fmd');g.wait_for_timeout(500);print('dalban',E("S.inst+' '+(S.et=='mel'?S.sn:S.sns.mel)+' '+on+' k'+S.key"));g.click('#play2')
    E("akOpen()");g.click('[data-ai]');g.wait_for_timeout(300);print('elővéve',E("ak.sd"));g.click('#akq')
    E("fmOpen()");g.select_option('#fmh1','');g.click('#fmj');i0=E("S.inst+S.sns.mel+S.sn");g.click('#fmo');g.wait_for_timeout(300);print('a dal hangja maradt',i0==E("S.inst+S.sns.mel+S.sn"));g.click('#play2');g.reload();g.wait_for_timeout(600);E("fmOpen()");print('újratöltve',repr(g.evaluate("fmh1.value")))
    # hangerők
    print(g.evaluate("""async()=>{return await __e(`(async()=>{const o={};for(const v of ['i:pluck','i:piano','i:flute','c:3:3','c:2:0','c:4:0','c:6:1','c:5:0','c:8:0','super']){const a0=ac,c=new OfflineAudioContext(1,44100*2,44100);ac=c;try{for(let i=0;i<4;i++)sdTone(c.destination,69+i*3,i*.45+.02,.4,v)}finally{ac=a0}const d=(await c.startRendering()).getChannelData(0);let s=0,p=0;for(const x of d){s+=x*x;p=Math.max(p,Math.abs(x))}o[v]=(10*Math.log10(s/d.length)).toFixed(1)+'/'+p.toFixed(2)}return JSON.stringify(o)})()`)}"""));g.evaluate("document.getElementById('fm').scrollTo(0,0)");g.screenshot(path='i2.png');b.close()
from PIL import Image
o=Image.new('RGB',(780,844))
for i in range(2):o.paste(Image.open(f'i{i+1}.png').convert('RGB'),(i*390,0))
o.save('n.png')
