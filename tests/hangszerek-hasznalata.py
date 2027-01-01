from kozos import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]);g=b.new_page(viewport={"width":390,"height":844});g.set_default_timeout(60000);g.on("pageerror",lambda e:print("ERR",e.stack[:600]));E=lambda x:g.evaluate('x=>__e(x)',x)
    g.goto(PROBA,wait_until="domcontentloaded");g.wait_for_timeout(600);g.evaluate("document.getElementById('ggn').value='hip.lofih'")
    c={}
    for i in range(30):
        g.click('#GEN');k=E("S.inst+'/'+(S.uacc?'my':S.ainst)");c[k]=c.get(k,0)+1
    print('lo-fi 30 dal',c)
    E("S.inst='ri_zong';S.uacc=false;S.ainst='ri_epiano';keyM={};draw()");g.wait_for_timeout(300);print('szól',E("on"),'snd',g.evaluate("[document.getElementById('qmel').value,document.getElementById('qacc').value,document.getElementById('inst').value]"))
    g.wait_for_timeout(2500);print('hurkok',E("LP.size"),'betöltve',E("Object.keys(RIB).filter(k=>RIB[k].z&&RIB[k].z.length).join()"));
    E("on&&stop()");E("brOpen('snd')");g.click('#brc button:has-text("Igazi")');print('böngésző',g.locator('.bi').count(),g.locator('.bi b').all_inner_texts());g.screenshot(path='i1.png');g.locator('.bp').nth(3).click();g.wait_for_timeout(500);g.select_option('#brt','mel');g.locator('.bu').nth(5).click();g.wait_for_timeout(200);print(g.inner_text('#brm'),E("S.inst"));g.click('#brx')
    E("fmOpen()");g.select_option('#fmh1','i:ri_kalim');g.click('#fmu');g.wait_for_timeout(500);g.evaluate("fmh1.scrollIntoView({block:'center'})");g.screenshot(path='i2.png');S=[]
    for i in range(12):g.click('#fmh2');S.append(g.evaluate("fmh1.selectedOptions[0].text"))
    print(S);g.select_option('#fmh1','i:ri_marim');g.click('#fmo');g.wait_for_timeout(300);print('dalban',E("S.inst"));E("stop()")
    with g.expect_download(timeout=170000) as d:g.evaluate("document.getElementById('wavb').click()")
    d.value.save_as('ri.wav');print('wav kész');g.reload();g.wait_for_timeout(1500);print('újratöltve',E("S.inst+' '+S.ainst"));b.close()
