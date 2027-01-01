"""Hangszerfelvétel, loop a dal tempójára, második hang, kottaolvasás."""
from kozos import *
from playwright.sync_api import sync_playwright

SEGED = r"""
window.wav = (C, sr) => { const n = C[0].length, k = C.length, b = new DataView(new ArrayBuffer(44 + n * k * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); b.setUint32(4, 36 + n * k * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, k, true); b.setUint32(24, sr, true); b.setUint32(28, sr * k * 2, true); b.setUint16(32, k * 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * k * 2, true);
  for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) b.setInt16(44 + (i * k + q) * 2, Math.max(-1, Math.min(1, C[q][i])) * 32767, true); return b.buffer; };
window.fajl = (buf, name) => { const a = [].concat(buf); return new File([wav(a.map(x => x), 44100)], name, { type: 'audio/wav' }); };
window.hangok = async (N, len) => { await __e("riLoad('ri_zong')"); const c = new OfflineAudioContext(1, len * 44100, 44100), g = c.createGain(); g.gain.value = .6; g.connect(c.destination); window.__c = c; window.__g = g; window.__N = N; __e("__N.forEach(([t,d,m,v]) => tone(__c, __g, m, t + .05, d, 'ri_zong', v || .5, 1))"); return (await c.startRendering()).getChannelData(0).slice(); };
window.dob = async (bpm, bars) => { const c = new OfflineAudioContext(1, Math.round(bars * 240 / bpm * 44100), 44100), g = c.createGain(); g.connect(c.destination); window.__c = c; window.__g = g; window.__q = 60 / bpm; window.__b = bars; __e("for (let i = 0; i < __b * 8; i++) { const t = i * __q / 2; if (i % 4 == 0) hit(__c, __g, t, 0, 1); if (i % 4 == 2) hit(__c, __g, t, 1, 1); hit(__c, __g, t, 2, .6); }"); return (await c.startRendering()).getChannelData(0).slice(); };
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(120000)
    hibak = []
    g.on("pageerror", lambda e: (hibak.append(str(e)), print("ERR", e.stack[:700])))
    E = lambda k: g.evaluate("x => __e(x)", k)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(500)
    g.add_script_tag(content=SEGED)
    E("S.bpm = 100, 0")
    # zongorafelvétel: C, Am, F, G akkord és dallam, 100 BPM
    g.evaluate("""async () => { const q = .6, N = [], A = [[48,60,64,67],[45,57,60,64],[41,57,60,65],[43,59,62,67]], M = [[72,76,79,76],[76,72,69,72],[77,76,72,69],[74,71,74,79]];
      A.forEach((c, b) => { c.forEach(m => N.push([b*4*q, 3.6*q, m, .4])); M[b].forEach((m, i) => N.push([(b*4+i)*q, .9*q, m, .6])); }); window.R0 = N;
      window.F = fajl([await hangok(N, 10)], 'zongora.wav'); }""")
    g.click("#esz [data-hm=p]")
    assert "akkord" in g.inner_text("#hmm").lower()
    g.evaluate("t => { window.T0 = performance.now(); window.__f = F; __e('hmFile(__f)') }", 0)
    g.wait_for_function("!document.getElementById('hmres').hidden")
    print("idő", g.evaluate("Math.round(performance.now() - T0)"), "ms;", g.inner_text("#hmm"))
    r = g.evaluate("""() => { const A = __e('hm.A'), ok = R0.filter(n => A.some(a => a.m == n[2] && Math.abs(a.t - n[0]) < .36)).length, jo = A.filter(a => R0.some(n => a.m == n[2])).length; return [R0.length, ok, A.length, jo] }""")
    print("valódi, megtalált, összes, helyes:", r)
    assert r[1] >= r[0] * .8 and r[3] >= r[2] * .8
    k = E("(() => { const g = hmG(), k0 = S.key; S.key = 0; const s0 = S.scale; S.scale = 'major'; const C = bpChords(g); const k = hmKey(g.K); S.key = k0; S.scale = s0; return [g.L, C, k, g.T.filter(x => x.s < g.L).map(x => x.m)] })()")
    print("ütem, akkordok, hangnem, dallam", k)
    assert k[0] == 32 and k[1] == [0, 5, 3, 4] and k[2] == 0
    g.screenshot(path="felvetel.png")
    g.click("#hml")
    g.wait_for_timeout(800)
    assert E("layN().some(x => x.E.length > 20)") and E("!!on")
    E("stop()")
    g.click("#esz [data-hm=p]")
    E("hmFile(__f)")
    g.wait_for_function("!document.getElementById('hmres').hidden")
    g.click("#hmg")
    g.wait_for_timeout(600)
    print("dal:", E("[S.key, S.scale, S.chords.join(), S.bpm].join(' ')"))
    E("stop()")
    # loop: 100 BPM dob egy 128 BPM dalba
    E("S.bpm = 128, 0")
    for bpm, bars in ((100, 2), (140, 4), (87, 1), (120, 8)):
        g.evaluate("async ([a, n]) => { window.__f = fajl([await dob(a, n)], 'dob.wav') }", [bpm, bars])
        E("lqOpen()")
        g.evaluate("async () => { await __e('lqFile(__f)') }")
        x = E("(() => { const x = lqN().pop(), P = VP[x.id]; return [x.n * 240 / x.d, x.n, x.md, x.cut, P.b.duration / st() / 8] })()")
        print("loop", bpm, bars, x, g.inner_text("#lqm"))
        assert abs(x[0] - bpm) < .6 and x[2] == "d" and abs(x[4] - x[1]) < .001
        # az ütések a dal rácsán maradnak
        h = E("(() => { const x = lqN().pop(), b = VP[x.id].b, o = tnOns(b.getChannelData(0), b.sampleRate, [['lp', 140]]).o, m = Math.max(...o.slice(3)), A = []; o.forEach((v, i) => { if (v > m * .4 && v >= (o[i-1]||0) && v > (o[i+1]||0)) A.push(i / 100) }); return A.map(t => { const q = t / st() / 4; return Math.abs(q - Math.round(q)) * st() * 4000 }) })()")
        print("  lábdob eltérése ms", [round(v) for v in h])
        assert max(h) < 25
        g.screenshot(path="loop.png")
        E("on && stop(), lqN().forEach(x => delTrack(x.id)), lqClose()")
    # dallamos loop: a hangmagasság megmarad, kérésre követi a hangnemet
    g.evaluate("async () => { const q = 60/90, N = []; [[57,60,64],[53,57,60],[48,55,64],[55,59,62]].forEach((c, b) => { for (let i = 0; i < 4; i++) c.forEach(m => N.push([(b*4+i)*q, q, m, .5])) }); const x = await hangok(N, 11); window.__f = fajl([x.slice(2205, 2205 + Math.round(16*q*44100))], 'akkord.wav') }")
    E("lqOpen(), S.key = 0, S.scale = 'major', 0")
    g.evaluate("async () => { await __e('lqFile(__f)') }")
    HK = "(() => { const x = lqN().pop(), b = VP[x.id].b, W = tnKey(b.getChannelData(0), b.sampleRate).W, v = [...Array(12).keys()].map(k => [0,2,4,5,7,9,11].reduce((p, d) => p + W[(k + d) % 12], 0)); return [x.n * 240 / x.d, x.n, x.md, x.kk, lqP(x), v.indexOf(Math.max(...v)), x.fk] })()"
    x = E(HK)
    print("dallamos", x)
    assert abs(x[0] - 90) < .6 and x[2] == "t" and x[3] == x[5] == 0
    E("S.key = 2, 0")
    if not x[6]:
        g.click("[data-q=fk]")
    g.evaluate("async () => { await __e('vocAll()') }")
    x = E(HK)
    print("D-re téve", x)
    assert x[4] == 2 and x[5] == 2
    E("on && stop(), play(0)")
    g.wait_for_timeout(700)
    # a letöltött hangban is benne van
    k = g.evaluate("""async () => { const f = async () => { const d = (await __e("mixRender(S.mode, '', false, () => 0, 0, 32)")).L; let s = 0; for (const v of d) s += v * v; return s / d.length }; const id = __e("lqN().pop().id"); __e("on && stop()"); const a = await f(); __e(`S['${id}'] = false`); const b = await f(); __e(`S['${id}'] = true`); return [a, b] }""")
    print("letöltés loopal és nélküle", k)
    assert abs(k[0] / k[1] - 1) > .02
    g.click("#lqx")
    # második hang
    g.click("[data-tab=mixer]")
    g.click("[data-l2a=mel]")
    g.wait_for_timeout(300)
    assert E("!!S.l2.mel") and g.locator("[data-l2=mel] select").input_value() != ""
    g.select_option("[data-l2=mel] select", "i:ri_vonos")
    g.click("[data-l2=mel] [data-l='-']")
    print("második hang", E("JSON.stringify(S.l2)"))
    g.locator("[data-l2=mel]").scroll_into_view_if_needed()
    g.screenshot(path="reteg.png")
    e = g.evaluate("""async () => { const f = async () => { const c = new OfflineAudioContext(1, 44100, 44100); window.__c = c; __e("tone2('mel', __c, __c.destination, 69, 0, .8, 'piano', .5, 0)"); const d = (await c.startRendering()).getChannelData(0); return d.reduce((a, v) => a + v * v, 0) }; await __e("riLoad('ri_vonos')"); const a = await f(); __e("window.__o = S.l2, S.l2 = {}"); const b = await f(); __e("S.l2 = window.__o"); return [a, b] }""")
    print("energia két hanggal és eggyel", e)
    assert e[0] > e[1] * 1.08
    g.click("[data-l2=mel] [data-l=x]")
    assert E("!S.l2.mel")
    g.click("#undo")
    assert E("!!S.l2.mel")
    # kotta
    g.click("[data-tab=kezdes]")
    g.click("#esz [data-ko]")
    for i in range(11):
        E(f"koGo({i})")
        g.wait_for_timeout(120)
        assert g.evaluate("document.getElementById('ko').scrollWidth") <= 390, i
        g.screenshot(path=f"kotta{i}.png")
        if i not in (8,):
            n = E("ko.N.map(n => n.m)")
            assert n and all(E("ko.lo") <= m <= E("ko.hi") for m in n), (i, n)
            assert g.locator(f"#kob [data-k='{n[0]}']").count() == 1
    E("koGo(0)")
    m = E("ko.N[0].m")
    g.locator(f"#kob [data-k='{67}']").click(position={"x": 12, "y": 150})
    print(g.inner_text("#kom"))
    g.screenshot(path="kotta-hiba.png")
    g.locator(f"#kob [data-k='{m}']").click(position={"x": 12, "y": 150})
    g.wait_for_timeout(950)
    for _ in range(10):
        m = E("ko.N[0].m")
        g.locator(f"#kob [data-k='{m}']").click(position={"x": 12, "y": 150})
        g.wait_for_timeout(900)
    g.wait_for_timeout(1700)
    print("lecke", E("ko.l"), E("JSON.stringify(ko.pt)"))
    assert E("ko.l") == 1
    g.click("#kox")
    assert not hibak
    b.close()
print("rendben")
