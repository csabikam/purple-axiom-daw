"""Dub techno: szerkezet, hangzásarányok és a nulláról építés."""
from kozos import *
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(200000)
    g.on("pageerror", lambda e: print("ERR", e.stack[:600]))
    belul = lambda k: g.evaluate("x => __e(x)", k)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(600)
    g.evaluate("ggn.value='dub'")
    assert g.evaluate("ggn.value") == "dub"
    print(belul("""(() => { const bad = [], o = {}; for (let i = 0; i < 40; i++) { S.glen = ['1','2','s','m','l'][i % 5]; genBest();
      const end = Math.max(...S.sec.map(x => x.s + x.l)); if (S.style != 'dub') bad.push('stílus ' + S.style);
      for (const c of S.clips) if (!(c.l > 0) || c.s + c.l > end || (c.t != 'fx' && !PD(c.p))) bad.push(c.t);
      for (let q = 0; q < end; q++) if (!S.clips.some(c => c.t != 'fx' && c.s <= q && q < c.s + c.l)) { bad.push('csend ' + S.glen + q); break }
      if (!S.clips.some(k => k.t == 'mel')) bad.push('nincs dallam');
      for (const P of S.parts) inPart(P.id, () => { for (const t of MEL()) for (const n of notesOf(t)) if (!(n.r >= 0 && n.r < rows() && n.l > 0)) bad.push('hang ' + t) });
      o[S.glen] = mmss(end * 240 / S.bpm) } return JSON.stringify([bad, o, S.chords, S.cx, S.ap, S.bpm]) })()"""))
    g.evaluate("""ggn.value='dub'""")
    belul("S.glen='2'")
    g.evaluate("GEN.click()")
    belul("on && stop()")
    g.click("[data-tab=dalok]")
    with g.expect_download() as d:
        g.click("#wavb")
    d.value.save_as("dub.wav")
    print(g.inner_text("#msg"))
    g.click("[data-tab=kezdes]")
    g.click("[data-kezd=zero]")
    g.click("#nub")
    g.select_option("#nug", "dub")
    for t in ("drum", "bass", "acc", "mel"):
        g.click(f"[data-nu=gen][data-t={t}]")
    assert g.locator("#nul .nus.ok").count() == 4
    g.click("[data-nz=song]")
    belul("stop()")
    b.close()
print("rendben")
