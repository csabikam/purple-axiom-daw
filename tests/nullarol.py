from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(8000);g.on("pageerror",lambda e:print("ERR",e.stack[:700]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(500);g.click('#GEN');g.wait_for_timeout(300);old=E("JSON.stringify([S.sec.length,S.bpm,S.parts.length,GH.length])")
    g.click('[data-vw="1"]');g.click('#nub');g.wait_for_timeout(400);g.screenshot(path='z1.png');print('üres',E("JSON.stringify([S.mode,S.bars,S.parts.length,TR.length,S.beat,S.bs.n,S.ap,notesOf('mel').length,S.bpm,on])"),g.locator('.nus.ok').count())
    g.select_option('#nug','melt');g.click('[data-nu=gen][data-t=drum]');g.wait_for_timeout(300);print('dob',E("on"),g.inner_text('#num'),g.locator('.nus.ok').count())
    g.click('[data-nu=br][data-t=bass]');g.wait_for_timeout(200);print('böngésző',g.locator('.bi').count(),g.input_value('#brgn'));g.click('.bi .bu');g.wait_for_timeout(300);g.click('#brx')
    g.click('[data-nu=gen][data-t=acc]');g.click('[data-nu=gen][data-t=mel]');g.wait_for_timeout(300);print(g.locator('.nus.ok').count(),E("S.chords.join()+' '+S.acc+' '+S.ap+' '+notesOf('mel').length"))
    g.click('[data-nz=song]');g.wait_for_timeout(500);print(g.inner_text('#num'),g.inner_text('#nuzt'),E("on"));g.evaluate("document.getElementById('nup').scrollIntoView()");g.wait_for_timeout(200);g.screenshot(path='z2.png')
    # szerkesztés az összerakás után, majd újra
    g.click('[data-nu=gen][data-t=drum]');g.click('[data-nz=song]');print('újra',E("S.parts.map(p=>p.name).join()"));g.click('[data-nz=loop]');print(E("S.mode"))
    g.click('[data-nu=del][data-t=mel]');print('kivéve',g.locator('.nus.ok').count());g.click('#undo');print('vissza',g.locator('.nus.ok').count())
    g.click('[data-nu=own][data-t=drum]');g.wait_for_timeout(200);print(g.evaluate("location.hash"),g.locator('[data-tab=basszus]').is_visible());g.click('[data-tab=kezdes]')
    for t,h in(('bass','basszus'),('mel','dallam')):g.click(f'[data-nu=own][data-t={t}]');g.wait_for_timeout(150);print(g.evaluate("location.hash"));g.click('[data-tab=kezdes]')
    g.click('[data-nu=own][data-t=acc]');g.wait_for_timeout(200)
    print(E("""(()=>{let bad=[];for(let i=0;i<120;i++){nuStart();const k=Object.keys(GYM)[i%12];S.glen='sml'[i%3];nuSty(k,true);const m=1+rnd(15);NUS.forEach(([t,,c],j)=>{if(m>>j&1){mBar=0;pkPut(pick(PKF.filter(q=>q.k==k&&q.g[0]==c)),t=='drum');if(!nuHas(t))bad.push('nincs '+t)}else if(nuHas(t))bad.push('van '+t)});if(m==(m&-m))continue;nuSong();const end=Math.max(...S.sec.map(x=>x.s+x.l));for(const c of S.clips)if(!(c.l>0)||c.s<0||c.s+c.l>end||(c.t!='fx'&&!PD(c.p)))bad.push(c.t);for(let q=0;q<end;q++)if(!S.clips.some(c=>c.t!='fx'&&c.s<=q&&q<c.s+c.l)){bad.push('csend '+m+' '+q);break}for(const p of S.parts)if(PD(p.id).beat.some(x=>!/^[0-4]{16}$/.test(x)))bad.push('beat')}return JSON.stringify([bad.length,[...new Set(bad)].slice(0,12)])})()"""))
    g.evaluate("()=>0");E("stop();draw()");g.click('#GEN');print('GEN után',g.locator('#nup').is_visible(),E("S.zero"));print('régi',old)
    g.reload(wait_until="domcontentloaded");g.wait_for_timeout(500);g.click('#nub');g.wait_for_timeout(100)
    for t in('drum','bass','acc','mel'):g.click(f'[data-nu=gen][data-t={t}]')
    g.click('[data-nz=song]');g.click('#play2');g.click('[data-tab=dalok]')
    with g.expect_download(timeout=200000) as d:g.click('#wavb')
    d.value.save_as('/tmp/z.wav');print(g.inner_text('#msg'));g.fill('#sname','Nulláról');print(g.evaluate("document.documentElement.scrollWidth"));b.close()
