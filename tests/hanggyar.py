"""A hanggyár hangjai: mind megszólal, nem kattan, és a dal hangereje rendben marad."""
from kozos import *
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(300000)
    g.on("pageerror", lambda e: print("ERR", e.stack[:600]))
    belul = lambda k: g.evaluate("x => __e(x)", k)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(600)
    r = belul("""(async () => { const rossz = [], h = []; const nev = new Set(); let db = 0;
      for (let c = 2; c < BK.length; c++) for (let j = 0; j < BK[c][2].length; j += c < HG0 ? 4 : 1) {
        const k = new OfflineAudioContext(1, 32000 * 1.4, 32000); synth(k, k.destination, c == HG0 + 6 ? 40 : 64, 0.1, 0.8, 0.5, bank(c, j), 5);
        const d = (await k.startRendering()).getChannelData(0); let e = 0, m = 0, s = 0;
        for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (i < 3190) e = Math.max(e, a); m = Math.max(m, a); s += a * a }
        if (!(m > 0.02 && m < 2.5) || e > 0.001) rossz.push(BK[c][2][j][0] + ' ' + m.toFixed(2) + ' ' + e.toFixed(3));
        if (c >= HG0) { db++; nev.add(BK[c][2][j][0]) } }
      return [rossz, db, nev.size, BK.flatMap(c => c[2]).length] })()""")
    print(r)
    assert not r[0] and r[1] == 200
    for m in ("prog", "techno", "house", "hip.trapn", "sajat"):
        g.evaluate("m => { ggn.value = m; GEN.click() }", m)
        belul("on && stop()")
        L = belul("(async () => { const b = (S.sec.find(x => /Drop|Refrén|Téma/.test(x.n)) || S.sec[0]).s * 8, x = await mixRender('song', '', true, () => {}, b, b + 64); return [lufs(x.L, x.R, x.sr), await finish(x.L, x.R, x.sr, 'club')] })()")
        print(m, "keverés", round(L[0], 1), "mastering után", round(L[1], 1), "LUFS")
        assert -13 < L[1] < -7
    b.close()
print("rendben")
