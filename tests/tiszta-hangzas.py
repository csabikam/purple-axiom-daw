"""Tiszta hangzás: a hangszerek mélye, a zengés mélye és a dal hangereje be- és kikapcsolva."""
from kozos import *
from playwright.sync_api import sync_playwright

# a legsűrűbb négy ütem, a mester kompresszora nélkül: teljes, mély, alsó közép, közép, magas szint dB-ben
MER = """async ([on, st]) => { __e('S.cln = ' + on + ', S.mode = "song", 0'); window.__st = st;
  const [L, R] = await __e(`(async () => { const A = clone(plOf('song')); let a = 0, b = -1; for (let s = 0; s + 4 <= lenOf('song') / 8; s += 4) { const n = A.filter(k => k.t != 'fx' && k.s <= s && k.s + k.l >= s + 4 && S[k.t] !== false).length; if (n > b) { b = n; a = s } } keyM = {}; const K = A.filter(k => (!__st || k.t == __st) && k.t != 'fx'); for (const k of K.filter(k => k.s <= a && k.s + k.l > a)) await makeLoop(k); return mxRender(K, a * 8, 32, __st || null) })()`);
  const e = (f) => { let s = 0; for (const X of [L, R]) { window.__x = Float32Array.from(X); for (const [t, h] of f) __e(`bq(__x, '${t}', ${h}, 0, 44100), 0`); for (const v of window.__x) s += v * v } return 10 * Math.log10(s / L.length / 2 + 1e-12) };
  const two = (t, h) => [[t, h], [t, h]];
  return [e([]), e(two('lp', 110)), e([...two('hp', 150), ...two('lp', 400)]), e([...two('hp', 500), ...two('lp', 2000)]), e(two('hp', 3000)), L.some(v => !isFinite(v))] }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(200000)
    hibak = []
    g.on("pageerror", lambda e: (hibak.append(str(e)), print("ERR", e.stack[:600])))
    E = lambda k: g.evaluate("x => __e(x)", k)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(500)
    assert E("S.cln") == 1
    for mu in ("melt", "house", "lofi" , "dub"):
        if not g.evaluate("v => { ggn.value = v; return ggn.selectedIndex >= 0 }", mu):
            continue
        g.evaluate("GEN.click()")
        E("on && stop()")
        print(mu, E("TR.map(([t]) => t + ':' + clnK(t) + ' ' + Math.round(clnP(t)[0])).join('  ')"))
        # az alaphang fölé sosem vág
        assert E("TR.every(([t]) => { const k = clnK(t); return k == 'semmi' || k == 'bass' || clnP(t)[0] <= Math.max(30, .81 * 440 * 2 ** ((clnLo(t) - 69) / 12)) })")
        for st in [""] + [t for t in E("TR.map(t => t[0])") if t != "drum"]:
            be, ki = g.evaluate(MER, [1, st]), g.evaluate(MER, [0, st])
            if ki[0] < -90:
                continue
            print("  ", (st or "egész").ljust(6), "szint", [round(x) for x in ki[:5]], "változás", [round(x - y, 1) for x, y in zip(be[:5], ki[:5])])
            assert not be[5]
            if not st:
                assert abs(be[0] - ki[0]) < 3 and abs(be[1] - ki[1]) < 2.5
        E("S.cln = 1, 0")
    # kapcsoló zene közben, visszavonással
    E("play(0)")
    g.click("[data-tab=mixer]")
    g.wait_for_timeout(300)
    g.click("#clnb")
    assert E("S.cln") == 0 and g.inner_text("#clnb").endswith("ki")
    g.wait_for_timeout(400)
    g.screenshot(path="tiszta.png")
    g.click("#undo")
    assert E("S.cln") == 1 and g.inner_text("#clnb").endswith("be")
    assert E("!!on") and g.evaluate("document.documentElement.scrollWidth") <= 390 and not hibak
    b.close()
print("rendben")
