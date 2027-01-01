"""A Purple Axiom Pulse böngészős próbája: pályák, játék, gyakorlás és a jam kódja.

Futtatás: python pulse/proba.py
Kell hozzá: pip install playwright, majd playwright install chromium
"""
import pathlib
import re
import tempfile

from playwright.sync_api import sync_playwright

ITT = pathlib.Path(__file__).parent
SOR = "addEventListener('resize', size);"
# A próba egy másolatot nyit meg, amely kiadja a játék belső állapotát
KI = """window.T = () => ({ mode, now: mode == 'play' ? now() : 0, notes, cnt, lv, prac });
window.Jm = () => ({ on: jon, b: jon ? jt() / spb() : 0, code: jcode() });
window.palyak = () => list.flatMap((s) => [s, s.dr].flatMap((x) => [0, 1, 2].map((d) =>
  [s.id, d, chart(x.cands, d, x.drum, 240 / s.bpm).length / s.dur])));
"""
# Magától játszik: a megfelelő pillanatban lenyomja és felengedi a billentyűket
ROBOT = """() => setInterval(() => { const s = T(), K = 'dfjk', ev = (t, l) => dispatchEvent(new KeyboardEvent(t, { key: K[l] }));
  if (s.mode != 'play') return;
  for (const n of s.notes) {
    if (!n.q && !n.s && Math.abs(n.t - s.now) < 0.03) { n.q = 1; ev('keydown', n.lane); if (!n.d) ev('keyup', n.lane); }
    if (n.q == 1 && n.d && s.now > n.t + n.d - 0.1) { n.q = 2; ev('keyup', n.lane); } } }, 6)"""
# Kick az 1. és 3., pergő a 2. és 4. negyeden
DOB = """() => { const P = [[0, 0], [1, 1], [2, 0], [3, 1]]; let n = 0;
  setInterval(() => { const s = Jm(); while (s.on && n < 4 && s.b >= P[n][0] + 0.01) dispatchEvent(new KeyboardEvent('keydown', { key: 'df'[P[n++][1]] })); }, 4) }"""


def main():
    forras = (ITT / 'index.html').read_text(encoding='utf-8')
    assert forras.count(SOR) == 1, 'a próba kapaszkodója eltűnt az index.html-ből'
    with tempfile.TemporaryDirectory() as m, sync_playwright() as p:
        f = pathlib.Path(m) / 'p.html'
        f.write_text(forras.replace(SOR, KI + SOR), encoding='utf-8')
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        lap = b.new_page(viewport={'width': 390, 'height': 760})
        hibak = []
        lap.on('pageerror', lambda e: hibak.append(str(e)))
        lap.goto(f.as_uri())
        for dal, neh, suru in lap.evaluate('palyak()'):
            assert 0.8 < suru < 6.5, f'{dal}, {neh}. nehézség: {suru:.1f} hang másodpercenként'
        print('pályák rendben')

        lap.evaluate(ROBOT)
        lap.click('#play')
        lap.wait_for_timeout(13000)
        cnt = lap.evaluate('T().cnt')
        assert cnt[0] >= 8 and cnt[2] <= 2, f'játék: {cnt}'
        print('játék rendben', cnt)
        lap.click('#pause')
        lap.click('#quit1')

        lap.click('#openprac')
        lap.select_option('#psec', '2')
        lap.click('#pstart')
        lap.wait_for_timeout(6000)
        assert lap.evaluate('T().prac.on') and lap.evaluate('T().cnt[0]') > 1, 'gyakorlás'
        print('gyakorlás rendben')
        lap.click('#pause')
        lap.click('#quit1')

        lap.click('[data-m="2"]')
        lap.click('[data-n="1"]')
        lap.click('#jgo')
        lap.evaluate(DOB)
        lap.wait_for_timeout(7000)
        kod = lap.evaluate('Jm().code')
        assert re.fullmatch(r'PULSE1;\d+;\d+;1;1000000010000000;0000100000001000;0{16};0{16}', kod), kod
        print('jam rendben', kod)
        b.close()
        assert not hibak, hibak
    print('Minden próba sikeres.')


main()
