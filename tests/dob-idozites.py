from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(8000);g.on("pageerror",lambda e:print("ERR",e.stack[:700]));E=lambda x:g.evaluate('x=>{const r=__e(x);return r instanceof Object&&!Array.isArray(r)?null:r}',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(400)
    print(E("""(()=>{const o=[];let bad=0,slow=0,gh=0,ends={};const V=['melt','prog','techno','house','minim','trance','sajat.sj5','sajat.sj1','sajat.sj4'];
    for(let i=0;i<90;i++){$('ggn').value=V[i%9];S.glen='sml'[i%3];genSong();const end=Math.max(...S.sec.map(x=>x.s+x.l));
     for(const k of S.clips)if(!(k.l>0)||k.s<0||k.s+k.l>end||(k.t!='fx'&&!PD(k.p))){bad++;if(bad<4)o.push(JSON.stringify([V[i%9],k,end]))}
     if(S.parts.some(p=>p.slow)){slow++;const s=slowP()[0],m=mainP(),a=PD(s.id),c=PD(m.id);if(a.chords.join()!=[0,0,1,1,2,2,3,3].map(q=>c.chords[q]).join())o.push('akk');inPart(s.id,()=>MEL().forEach(t=>notesOf(t).forEach(x=>{if(x.r<0||x.r>=rows()||x.s+x.l>64||x.l<1)bad++})))}
     if(S.parts.some(p=>/2/.test(PD(p.id).beat[1])))gh++;const L=S.sec[S.sec.length-1],lc=S.clips.filter(k=>k.t=='drum'&&k.s>=L.s);ends[lc.some(k=>k.l==1)?'hurok':'más']=(ends[lc.some(k=>k.l==1)?'hurok':'más']||0)+1}
    return ['hibás klip/hang',bad,'lassú kiállás',slow,'halk ütés',gh,JSON.stringify(ends),...o]})()"""))
    g.evaluate("document.getElementById('ggn').value='melt'");g.click('#GEN');g.click('#play2');g.click('[data-tab=dobok]')
    q='#dr [data-i="1"][data-j="5"]';v=[E("S.beat[1][5]")]
    for _ in range(3):g.click(q);v.append(E("S.beat[1][5]"))
    print('kör',v);E("S.beat[1]='0020001000200010',S.beat[2]='1111111111111111',draw()");g.evaluate("document.getElementById('dr').scrollIntoView({block:'center'})");g.screenshot(path='gh.png')
    # hang: halk ütés és időzítés a kész hurokban
    r=g.evaluate("""async()=>{const f=__e(`(async(beat,lz)=>{S.lz=lz;S.beat=beat;S.swing=0;keyM={};const k={t:'drum',p:S.pid,s:0,l:8,o:0};while(busy)await new Promise(z=>setTimeout(z,50));await makeLoop(k);const b=loopOf(k).b,x=b.getChannelData(0),sr=44100,st16=st()/2;const pk=(a,z)=>{let m=0;for(let i=Math.max(0,a|0);i<Math.min(x.length,z);i++)m=Math.max(m,Math.abs(x[i]));return m};const on=(i)=>{const c=i*st16*sr;for(let j=c-1200;j<c+2000;j++){if(Math.abs(x[(j+x.length)%x.length|0])>.02)return Math.round((j-c)/44.1*10)/10}return null};return[pk(4*st16*sr,5*st16*sr),pk(12*st16*sr,13*st16*sr),on(0),on(4),on(8)]})`);const Z='0'.repeat(16);const a=await f([Z,'0000100000002000',Z,Z,Z],0),c=[];for(const l of[-100,0,100])c.push(await f([Z,Z,'1000100010001000',Z,Z],l));return[a,c]}""");print('erős/halk pergő csúcs',r[0][:2],'cin kezdet ms',[x[2:] for x in r[1]])
    b.close()
