from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(6000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]))
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(300)
    n=lambda:g.evaluate("(()=>{const s=JSON.parse(localStorage.dallam1);for(const k of['sel','pz','zoom','cat','len','mode','loop','et','nt','pid'])delete s[k];return s})()");T=lambda k:(g.click(f'[data-tab={k}]'),g.wait_for_timeout(60))
    assert g.locator('#undo').is_disabled()
    ran=lambda i,v:g.evaluate(f"(()=>{{const e=document.getElementById('{i}');e.value='{v}';e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
    A=[('műfaj',lambda:g.click('[data-g=melt]')),('dob',lambda:g.click('[data-kd="2"]')),('dallam',lambda:g.click('#kgen')),('hang',lambda:g.click('#knext')),('némít',lambda:g.click('[data-km=acc]')),
     ('hangerő',lambda:ran('dvol',33)),('bpm',lambda:(g.fill('#nbpm','127'),g.keyboard.press('Enter'))),('fx',lambda:(T('mixer'),g.click('[data-fxb=mel]'),g.select_option('#fxadd','rev'))),('fx állít',lambda:ran('fz0_mid',7)),('eq',lambda:ran('elo',6)),
     ('szinti',lambda:(T('szinti'),g.click('#rnd'))),('basszus',lambda:(T('basszus'),g.click('#bwow'))),('lépés',lambda:g.click('#bsq [data-r="4"][data-j="1"]')),('hangszer',lambda:(T('mixer'),g.select_option('#tcount','8'))),('dal',lambda:(T('dalok'),g.click('#auto')))]

    H=[n()]
    for w,f in A:
        f();g.wait_for_timeout(40);s=n();assert s!=H[-1],w;H.append(s)
    c=0
    for i in range(len(A)-1,-1,-1):
        g.click('#undo');g.wait_for_timeout(30);s=n()
        if s!=H[i]:print('ELTÉR',A[i][0],[k for k in s if s[k]!=H[i].get(k)])
        else:c+=1
    print('undo',c,'/',len(A),g.locator('#undo').is_disabled(),g.inner_text('#toast'))
    for i in range(len(A)):g.click('#redo');g.wait_for_timeout(20)
    print('redo',n()==H[-1])
    T('dallam');g.click('[data-nt=x1]');T('szinti');T('mixer');d=g.evaluate("past.length") if False else None
    T('kezdes');g.screenshot(path='u.png',clip={"x":0,"y":0,"width":390,"height":130});print('ok',g.evaluate("[document.documentElement.scrollWidth,document.getElementById('nav').scrollWidth]"));g.set_viewport_size({"width":360,"height":700});print(g.evaluate("document.getElementById('nav').scrollWidth"));b.close()
