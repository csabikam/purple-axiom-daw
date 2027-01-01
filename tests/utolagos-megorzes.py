from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(9000);g.on("pageerror",lambda e:print("ERR",e.stack[:700]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(500);g.evaluate("document.getElementById('ggn').value='prog'");g.click('#GEN');g.wait_for_timeout(400)
    g.click('[data-tab=dallam]');o=E("nKey(S.notes)");g.click('#vrg');print(g.inner_text('#vrm'),E("[vrS.same.length,new Set([vrS.O,...vrS.L].map(nKey)).size,vrS.L.map(x=>x.length).join()].join(' ; ')"))
    for i in range(8):g.click(f'[data-vr="{i}"]')
    print(g.inner_text('#vrm'),E("on"),E("S.parts.map(p=>p.name+':'+(inPart(p.id,()=>nKey(notesOf('mel')))==nKey(vrS.L[7]))).join(' ')"));g.evaluate("document.getElementById('vrc').scrollIntoView();scrollBy(0,-155)");g.wait_for_timeout(200);g.screenshot(path='v1.png')
    g.click('[data-vr="-1"]');print('eredeti',o==E("nKey(S.notes)"));g.click('[data-vr="2"]');g.click('#undo');print('undo',o==E("nKey(S.notes)"));g.click('[data-vr="3"]');g.click('#vrg');print('új alap',E("nKey(vrS.O)==nKey(S.notes)"),g.inner_text('#vrg'))
    print('tömeg',E("""(()=>{const bad={};for(let i=0;i<120;i++){$('ggn').value=['techno','minim','melt','hip.trapn','hip.jazz','sajat.sj2','trance','hip.neo'][i%8];genSong();const n=S.bars*8,O=clone(S.notes);if(O.length<3)continue;for(let k=0;k<8;k++){const v=vrMake(k,O);if(v.length<2)bad['kevés '+k]=(bad['kevés '+k]||0)+1;v.forEach((x,j)=>{if(!(x.r>=0&&x.r<rows()&&x.l>0&&x.s+x.l<=n&&(!j||x.s>=v[j-1].s+v[j-1].l)))bad['hiba '+k]=(bad['hiba '+k]||0)+1});if(nKey(v)==nKey(O))bad['azonos '+k]=(bad['azonos '+k]||0)+1}}return JSON.stringify(bad)})()"""))
    # utólagos megőrzés: ismert ritmus vissza
    g.click('#play2');g.wait_for_timeout(300)
    print('szintetikus',E("""(()=>{genSong();const O=S.notes.slice(0,12).map(x=>({s:x.s,r:x.r,l:x.l})),n=S.bars*8;const f=(p,sg)=>{CL=O.map(x=>({m:midi(x.r),t:100+x.s*st()+(Math.random()-.5)*.05,p:p?x.s:null,d:x.l*st(),song:sg}));return capNotes()};const g=(N,k)=>N.map(x=>x.s-(k?N[0].s:0)+':'+x.r).join()==O.map(x=>x.s-(k?O[0].s:0)+':'+x.r).join();return[g(f(1,false),0),g(f(0,false),1)].join()})()"""),E("(()=>{const T=[];for(let b=0;b<4;b++)for(const[s,k]of[[0,0],[4,1],[8,0],[12,1],[14,2]])T.push({k,t:50+(b*8+s/2)*st()+(Math.random()-.5)*.04,p:b*8+s/2});T.push({k:0,t:50+9.5*st(),p:9.5});T.sort((a,b)=>a.t-b.t);CD=T;const o=S.beat;capDrum();return S.beat.slice(0,3).join('|')})()"))
    # valódi koppintások
    E("CL=[];S.mode='part';draw()");g.click('#play2');g.wait_for_timeout(400)
    for i in(0,2,4,2):g.locator('#pno button').nth(i).click();g.wait_for_timeout(330)
    print(g.inner_text('#cpm'));g.click('#cpm');print(g.inner_text('#toast'),E("nKey(S.notes)"),E("on"));g.click('#undo')
    g.click('[data-tab=kezdes]');g.click('#jpo');
    for i in(0,1,0,2):g.locator('#jpg button').nth(i).dispatch_event('pointerdown');g.wait_for_timeout(200)
    print(g.inner_text('#jpk'));g.click('#jpk');g.wait_for_timeout(100);print(g.inner_text('#toast'),E("S.beat.join('|')"));g.click('[data-jm=mel]')
    for i in(0,3,5):g.locator('#jpg button').nth(i).dispatch_event('pointerdown');g.wait_for_timeout(200)
    print(g.inner_text('#jpk'));g.wait_for_timeout(2500);g.screenshot(path='v2.png');g.click('#jpk');print(E("S.notes.length"),g.evaluate("document.documentElement.scrollWidth"));b.close()
