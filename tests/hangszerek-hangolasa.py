from kozos import *
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(20000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600)
    print(E("""(async()=>{const o={};const A=['piano','pluck','flute',...RIG.map(x=>x[0])];for(const i of A){const t0=performance.now();await riLoad(i);const ms=performance.now()-t0|0;const c=new OfflineAudioContext(1,44100*6,44100),g=c.createGain();g.connect(c.destination);for(let q=0;q<8;q++)tone(c,g,60+[0,3,7,12,15,12,19,24][q],.02+q*.5,.45,i,.6,false);const d=(await c.startRendering()).getChannelData(0);let s=0,p=0,bad=0;for(const x of d){s+=x*x;p=Math.max(p,Math.abs(x));if(!isFinite(x))bad++}
    /* hangolás: kitartott hangok */const U=[];for(const m of [41,48,55,60,64,67,72,76,79,84,88]){const c=new OfflineAudioContext(1,44100*1.2,44100);tone(c,c.destination,m,.0,1.15,i,.6,1);const x=(await c.startRendering()).getChannelData(0),f=440*2**((m-69)/12);let bst=-60,bv=0;for(let ce=-60;ce<=60;ce+=3){let re=0,im=0;const w=2*Math.PI*f*2**(ce/1200)/44100;for(let n=4000;n<48000;n+=2){const h=Math.sin(Math.PI*(n-4000)/44000)**2;re+=x[n]*Math.cos(w*n)*h;im+=x[n]*Math.sin(w*n)*h}const a=re*re+im*im;if(a>bv){bv=a;bst=ce}}U.push(bst)}
    o[i]=[(10*Math.log10(s/d.length)).toFixed(1),p.toFixed(2),ms+'ms',U.join(' ')]}return Object.entries(o).map(x=>x.join(' | ')).join('\\n')})()"""))
    # kitartott vonós: loop simaság
    print('hosszú hang',E("""(async()=>{const r=[];for(const i of['ri_vonos','ri_fuvola'])for(const m of[48,60,72,84]){const c=new OfflineAudioContext(1,44100*9,44100);tone(c,c.destination,m,0,8.5,i,.6,1);const d=(await c.startRendering()).getChannelData(0);let mn=9,mx=0,j=0;for(let a=44100;a<44100*8.2;a+=2205){let s=0;for(let n=a;n<a+4410;n++)s+=d[n]*d[n];s=Math.sqrt(s/4410);mn=Math.min(mn,s);mx=Math.max(mx,s)}for(let n=44100;n<44100*8;n++)j=Math.max(j,Math.abs(d[n]-2*d[n-1]+d[n-2]));r.push(i+m+' '+(20*Math.log10(mx/mn)).toFixed(1)+'dB '+j.toFixed(3))}return r.join(', ')})()"""))
    b.close()
