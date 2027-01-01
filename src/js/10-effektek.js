/* egy effekt: bemenet, kimenet, beállító és leállító */

/** unit: Egy effekt felépítése: EQ, kompresszor, zengés, visszhang, torzítás és a többi. */
function unit(c, ty) {
  const G = (v = 1) => {
      const g = c.createGain();
      g.gain.value = v;
      return g;
    },
    F = (t, f) => {
      const x = c.createBiquadFilter();
      x.type = t;
      if (f) x.frequency.value = f;
      return x;
    },
    L = [],
    osc = (t = 'sine') => {
      const o = c.createOscillator();
      o.type = t;
      o.start();
      L.push(o);
      return o;
    },
    I = G(),
    O = G(),
    dry = G(0),
    wet = G(),
    link = (...a) => {
      for (let i = 1; i < a.length; i++) a[i - 1].connect(a[i]);
    };
  I.connect(dry);
  dry.connect(O);
  wet.connect(O);
  const mix = (v) => {
    const x = v / 100;
    dry.gain.value = Math.cos((x * Math.PI) / 2);
    wet.gain.value = Math.sin((x * Math.PI) / 2);
  };
  let set;
  if (ty == 'eq') {
    const a = F('highpass'),
      b = F('lowshelf', 160),
      m = F('peaking'),
      d = F('highshelf', 6000),
      e = F('lowpass');
    m.Q.value = 1;
    link(I, a, b, m, d, e, wet);
    set = (p) => {
      a.frequency.value = p.lc ? hz(p.lc, 20, 1500) : 10;
      b.gain.value = p.lo;
      m.frequency.value = hz(p.mf, 150, 7000);
      m.gain.value = p.mid;
      d.gain.value = p.hi;
      e.frequency.value = hz(p.hc, 300, 20000);
    };
  }
  if (ty == 'filt') {
    const a = F('lowpass'),
      b = F('lowpass'),
      o = osc(),
      m = G(0);
    link(I, a, b, wet);
    link(o, m);
    m.connect(a.detune);
    m.connect(b.detune);
    set = (p) => {
      for (const x of [a, b]) {
        x.type = { Aluláteresztő: 'lowpass', Felüláteresztő: 'highpass', Sáváteresztő: 'bandpass' }[p.ty] || 'lowpass';
        x.frequency.value = hz(p.cut, 40, 18000);
      }
      a.Q.value = p.res / 6;
      b.Q.value = p.ty == 'Sáváteresztő' ? 1 : 0;
      m.gain.value = p.dep * 30;
      o.frequency.value = lfoHz(p.rt);
    };
  }
  if (ty == 'delay') {
    const a = c.createDelay(4),
      b = c.createDelay(4),
      f1 = G(),
      f2 = G(),
      lp = F('lowpass'),
      hp = F('highpass', 180),
      mg = c.createChannelMerger(2),
      mono = G();
    mono.channelCount = 1;
    mono.channelCountMode = 'explicit';
    link(I, mono, hp, lp, a);
    a.connect(mg, 0, 0);
    link(a, f1, b);
    b.connect(mg, 0, 1);
    link(b, f2, a);
    mg.connect(wet);
    set = (p) => {
      a.delayTime.value = b.delayTime.value = Math.min(3.9, dSec(p.tm));
      f1.gain.value = f2.gain.value = p.fb / 100;
      lp.frequency.value = hz(p.tone, 500, 16000);
      const x = p.mix / 100;
      dry.gain.value = Math.min(1, 2 - 2 * x);
      wet.gain.value = Math.min(1, 2 * x) * 0.9;
    };
  }
  if (ty == 'rev') {
    const d = c.createDelay(0.3),
      v = c.createConvolver(),
      lp = F('lowpass'),
      hp = F('highpass', 160);
    let last;
    link(I, d, hp, v, lp, wet);
    set = (p) => {
      const s = EC(c) ? Math.min(1.1, revLen(p)) : revLen(p),
        k = s.toFixed(1);
      if (k != last) {
        last = k;
        v.buffer ? 0 : 0;
        try {
          v.buffer = impulse(c, +k);
        } catch (e) {}
      }
      d.delayTime.value = (p.pre / 1000) * 1.5;
      lp.frequency.value = hz(p.tone, 800, 18000);
      const x = p.mix / 100;
      dry.gain.value = Math.min(1, 2 - 2 * x);
      wet.gain.value = Math.min(1, 2 * x) * 1.6;
    };
  }
  if (ty == 'dist') {
    const pre = G(),
      s = c.createWaveShaper();
    s.oversample = EC(c) ? '2x' : '4x';
    const lp = F('lowpass'),
      po = G();
    link(I, pre, s, lp, po, wet);
    set = (p) => {
      const d = p.drv / 100;
      pre.gain.value = 1 + d * d * 24;
      const k = p.ty,
        cv = new Float32Array(2049);
      for (let i = 0; i < 2049; i++) {
        const x = i / 1024 - 1;
        cv[i] =
          k == 'Kemény' ? Math.max(-0.7, Math.min(0.7, x * 1.4)) : k == 'Hajtogató' ? Math.sin(x * 4.7) * 0.8 : Math.tanh(x * 2) * 0.9;
      }
      s.curve = cv;
      po.gain.value = 1 / (1 + d * 2.2);
      lp.frequency.value = hz(p.tone, 600, 20000);
      mix(p.mix);
    };
  }
  if (ty == 'comp') {
    const k = c.createDynamicsCompressor(),
      g = G();
    link(I, k, g, wet);
    set = (p) => {
      k.threshold.value = p.th;
      k.ratio.value = p.ra;
      k.attack.value = p.at / 1000;
      k.release.value = p.re / 1000;
      k.knee.value = 8;
      g.gain.value = 10 ** ((p.mk - Math.max(0, -p.th * (1 - 1 / p.ra) * 0.6)) / 20);
    };
  }
  if (ty == 'cho' || ty == 'fla') {
    const mg = c.createChannelMerger(2),
      D = [0, 1].map((q) => {
        const d = c.createDelay(0.1),
          m = G(),
          f = G(0),
          o = osc();
        link(I, d);
        d.connect(mg, 0, q);
        link(d, f, d);
        link(o, m);
        m.connect(d.delayTime);
        return { d, m, f, o, q };
      });
    mg.connect(wet);
    set = (p) => {
      for (const x of D) {
        const ch = ty == 'cho',
          b = ch ? 0.016 + x.q * 0.006 : 0.0035;
        x.d.delayTime.value = b;
        x.m.gain.value = (((x.q ? -1 : 1) * p.dep) / 100) * (ch ? 0.005 : 0.003);
        x.f.gain.value = ch ? 0 : p.fb / 100;
        x.o.frequency.value = lfoHz(p.rt);
      }
      mix(p.mix);
    };
  }
  if (ty == 'pha') {
    const A = [350, 700, 1400, 2600].map((f) => F('allpass', f)),
      o = osc(),
      m = G(),
      f = G(),
      e = G();
    link(I, e, ...A, wet);
    link(A[3], f, e);
    link(o, m);
    A.forEach((a) => m.connect(a.detune));
    set = (p) => {
      m.gain.value = p.dep * 20;
      f.gain.value = p.fb / 100;
      o.frequency.value = lfoHz(p.rt);
      mix(p.mix);
    };
  }
  if (ty == 'crush') {
    const s = c.createWaveShaper();
    link(I, s, wet);
    set = (p) => {
      const n = 2 ** (p.bit - 1),
        cv = new Float32Array(8193);
      for (let i = 0; i < 8193; i++) cv[i] = Math.round((i / 4096 - 1) * n) / n;
      s.curve = cv;
      mix(p.mix);
    };
  }
  if (ty == 'apan') {
    const s = c.createStereoPanner ? c.createStereoPanner() : G(),
      o = osc(),
      m = G();
    link(I, s, wet);
    link(o, m);
    if (s.pan) m.connect(s.pan);
    set = (p) => {
      m.gain.value = p.dep / 100;
      o.frequency.value = lfoHz(p.rt);
    };
  }
  if (ty == 'gate') {
    const g = G(),
      o = osc('square'),
      m = G(),
      lp = F('lowpass', 60);
    link(I, g, wet);
    link(o, lp, m);
    m.connect(g.gain);
    set = (p) => {
      const d = p.dep / 100;
      g.gain.value = 1 - d / 2;
      m.gain.value = d / 2;
      o.frequency.value = lfoHz(p.rt);
    };
  }
  if (ty == 'wid') {
    const s = c.createChannelSplitter(2),
      mg = c.createChannelMerger(2),
      up = G(),
      ll = G(),
      lr = G(),
      rl = G(),
      rr = G();
    up.channelCount = 2;
    up.channelCountMode = 'explicit';
    link(I, up, s);
    s.connect(ll, 0);
    s.connect(lr, 0);
    s.connect(rl, 1);
    s.connect(rr, 1);
    ll.connect(mg, 0, 0);
    rl.connect(mg, 0, 0);
    lr.connect(mg, 0, 1);
    rr.connect(mg, 0, 1);
    mg.connect(wet);
    set = (p) => {
      const w = p.w / 100;
      ll.gain.value = rr.gain.value = (1 + w) / 2;
      lr.gain.value = rl.gain.value = (1 - w) / 2;
    };
  }
  return {
    I,
    O,
    set,
    kill() {
      for (const o of L)
        try {
          o.stop();
        } catch (e) {}
      O.disconnect();
    },
  };
}
const CEIL = Float32Array.from({ length: 4097 }, (_, i) => {
  const x = (i / 2048 - 1) * 4,
    a = Math.abs(x);
  return a < 0.7 ? x : Math.sign(x) * (0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27));
});
const ABS = Float32Array.from({ length: 1025 }, (_, i) => Math.abs(i / 512 - 1)),
  LEV = Float32Array.from({ length: 1025 }, (_, i) => Math.min(1, Math.max(0, i / 512 - 1) / 0.07)),
  HARM = Float32Array.from({ length: 1025 }, (_, i) => {
    const x = i / 512 - 1;
    return Math.tanh(x * 7 + 0.6) - Math.tanh(0.6);
  });
/* előadó effektek jelútja: szűrők, dadogás (rövid hurok), visszhang és szalagleállás a teljes hangon */

/** pfx: Az előadó effektek jelútja. */
function pfx(c) {
  const g = (v) => {
      const x = c.createGain();
      x.gain.value = v;
      return x;
    },
    I = g(1),
    O = g(1),
    F = c.createBiquadFilter(),
    H = c.createBiquadFilter(),
    dry = g(1),
    D = c.createDelay(1.2),
    tg = g(1),
    sg = g(0),
    SD = c.createDelay(1),
    sf = g(0),
    so = g(0),
    eg = g(0),
    E = c.createDelay(2),
    ef = g(0.58),
    hp = c.createBiquadFilter();
  F.type = 'lowpass';
  F.frequency.value = 20000;
  H.type = 'highpass';
  H.frequency.value = 10;
  hp.type = 'highpass';
  hp.frequency.value = 250;
  D.delayTime.value = 0;
  I.connect(F);
  F.connect(H);
  H.connect(dry);
  dry.connect(D);
  D.connect(tg);
  tg.connect(O);
  I.connect(sg);
  sg.connect(SD);
  SD.connect(sf);
  sf.connect(SD);
  SD.connect(so);
  so.connect(O);
  I.connect(eg);
  eg.connect(hp);
  hp.connect(E);
  E.connect(ef);
  ef.connect(E);
  E.connect(O);
  const s = (p, v, t, k = 0.006) => {
      p.cancelScheduledValues(t);
      p.setTargetAtTime(v, t, k);
    },
    hold = (p, t) => {
      if (p.cancelAndHoldAtTime) return p.cancelAndHoldAtTime(t);
      const v = p.value;
      p.cancelScheduledValues(0);
      p.setValueAtTime(v, c.currentTime);
      p.setValueAtTime(v, t);
    };
  return {
    I,
    O,
    on(k, t) {
      const b = st();
      if (k == 'lp') {
        hold(F.frequency, t);
        F.frequency.exponentialRampToValueAtTime(240, t + b * 8);
        F.Q.value = 5;
      }
      if (k == 'hp' || k == 'bd') {
        hold(H.frequency, t);
        H.frequency.exponentialRampToValueAtTime(k == 'hp' ? 2600 : 900, t + b * (k == 'hp' ? 8 : 16));
        H.Q.value = k == 'hp' ? 4 : 1;
      }
      if (k == 's8' || k == 's16') {
        const L = Math.min(0.95, k == 's8' ? b : b / 2);
        SD.delayTime.cancelScheduledValues(t);
        SD.delayTime.setValueAtTime(L, t);
        s(sf.gain, 0, t, 0.001);
        sg.gain.cancelScheduledValues(t);
        sg.gain.setTargetAtTime(1, t, 0.002);
        sg.gain.setTargetAtTime(0, t + L - 0.004, 0.0015);
        sf.gain.setValueAtTime(1, t + L - 0.002);
        dry.gain.cancelScheduledValues(t);
        dry.gain.setTargetAtTime(0, t + L - 0.004, 0.002);
        so.gain.cancelScheduledValues(t);
        so.gain.setTargetAtTime(1, t + L - 0.004, 0.002);
      }
      if (k == 'ec') {
        E.delayTime.setValueAtTime(Math.min(1.9, b * 1.5), t);
        s(eg.gain, 0.75, t, 0.01);
      }
      if (k == 'ts') {
        const T = 1;
        D.delayTime.cancelScheduledValues(t);
        D.delayTime.setValueAtTime(0, t);
        for (let i = 1; i <= 20; i++) D.delayTime.linearRampToValueAtTime(((i / 20) * T) ** 2 / (2 * T), t + (i / 20) * T);
        tg.gain.cancelScheduledValues(t);
        tg.gain.setValueAtTime(1, t + T * 0.75);
        tg.gain.linearRampToValueAtTime(0, t + T);
      }
    },
    off(k, t) {
      if (k == 'lp') {
        hold(F.frequency, t);
        F.frequency.exponentialRampToValueAtTime(20000, t + 0.12);
        F.Q.setValueAtTime(0.7, t + 0.12);
      }
      if (k == 'hp' || k == 'bd') {
        hold(H.frequency, t);
        s(dry.gain, 0, t, 0.003);
        H.frequency.setValueAtTime(10, t + 0.02);
        H.Q.setValueAtTime(0.7, t + 0.02);
        dry.gain.setTargetAtTime(1, t + 0.05, 0.006);
      }
      if (k[0] == 's') {
        s(sg.gain, 0, t, 0.002);
        s(so.gain, 0, t, 0.004);
        sf.gain.cancelScheduledValues(t);
        sf.gain.setValueAtTime(0, t + 0.03);
        s(dry.gain, 1, t, 0.004);
      }
      if (k == 'ec') s(eg.gain, 0, t, 0.02);
      if (k == 'ts') {
        tg.gain.cancelScheduledValues(t);
        tg.gain.setTargetAtTime(0, t, 0.004);
        D.delayTime.cancelScheduledValues(t);
        D.delayTime.setValueAtTime(0, t + 0.03);
        tg.gain.setTargetAtTime(1, t + 0.035, 0.008);
      }
    },
  };
}

/** mkbus: A teljes keverő felépítése: sávok, EQ, effektek, oldallánc, master. */
const mkbus = (c, pre) => {
  let px = null;
  const g = c.createGain(),
    k = c.createDynamicsCompressor(),
    dk = c.createGain(),
    d = c.createDelay(2),
    fb = c.createGain(),
    dw = c.createGain(),
    cv = c.createConvolver(),
    rw = c.createGain(),
    mg = c.createGain(),
    T = {},
    N = {},
    M = {};
  g.gain.value = 0.7;
  const U = {},
    ends = { master: [g, k] };
  k.connect(mg);
  const me = c.createGain();
  mg.connect(me);
  if (c.clean) me.connect(c.destination);
  else {
    const a = c.createGain(),
      w = c.createWaveShaper();
    a.gain.value = 0.25;
    w.curve = CEIL;
    if (!pre && c == ac) {
      px = pfx(c);
      me.connect(px.I);
      px.O.connect(a);
    } else me.connect(a);
    a.connect(w);
    w.connect(c.destination);
  }
  k.threshold.value = -7;
  k.knee.value = 5;
  k.ratio.value = 20;
  k.attack.value = 0.002;
  k.release.value = 0.13;
  if (S.tk && !c.clean) {
    k.threshold.value = -2.5;
    k.knee.value = 3;
    g.gain.value = 0.56;
  }
  if (c.clean) {
    k.threshold.value = 0;
    k.knee.value = 0;
    k.ratio.value = 1;
  }
  let ml = 1;
  const an = (x, t) => {
    M[t] = c.createAnalyser();
    M[t].fftSize = 512;
    x.connect(M[t]);
  };
  an(mg, 'master');
  const n = Math.floor(c.sampleRate * (EC(c) ? 0.8 : 1.8)),
    ir = c.createBuffer(2, n, c.sampleRate);
  for (let q = 0; q < 2; q++) {
    const a = ir.getChannelData(q);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  }
  /* a zengésbe menő jelből kimarad a mély és a sistergő magas; a visszhangból csak a mély */
  const zl = c.createBiquadFilter(),
    zh = c.createBiquadFilter(),
    zd = c.createBiquadFilter();
  zl.type = zd.type = 'highpass';
  zh.type = 'lowpass';
  zl.connect(zh);
  zh.connect(cv);
  let zc = null;
  fb.gain.value = 0.35;
  d.connect(fb);
  fb.connect(d);
  d.connect(zd);
  zd.connect(dw);
  dw.connect(dk);
  cv.connect(rw);
  rw.connect(dk);
  dk.connect(g);
  for (const [t] of TR) {
    const o = (N[t] = {}),
      F = (ty, f) => {
        const x = c.createBiquadFilter();
        x.type = ty;
        x.frequency.value = f;
        return x;
      };
    T[t] = c.createGain();
    o.lo = F('lowshelf', 200);
    o.mid = F('peaking', 1000);
    o.hi = F('highshelf', 4000);
    o.pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    o.vol = c.createGain();
    o.rs = c.createGain();
    o.es = c.createGain();
    o.au = F('lowpass', 20000);
    o.ag = c.createGain();
    T[t].connect(o.au);
    o.au.connect(o.ag);
    o.ch = F('highpass', 10);
    o.cp = F('peaking', 1000);
    o.ag.connect(o.ch);
    o.ch.connect(o.cp);
    o.cp.connect(o.lo);
    o.lo.connect(o.mid);
    o.mid.connect(o.hi);
    ends[t] = [o.hi, o.vol];
    o.vol.connect(o.pan);
    o.pan.connect(t == 'drum' || vocOf(t) ? g : dk);
    o.vol.connect(o.rs);
    o.rs.connect(zl);
    o.vol.connect(o.es);
    o.es.connect(d);
    an(o.vol, t);
  }
  const wire = (t) => {
    if (!ends[t]) return;
    const [a, b] = ends[t];
    (U[t] || []).forEach((u) => u.kill());
    a.disconnect();
    let x = a;
    U[t] = ((pre && eco) || (c.stem && t == 'master') ? [] : S.fxc[t] || [])
      .filter((f) => f.on && FD[f.t])
      .map((f) => {
        const u = unit(c, f.t);
        u.f = f.id;
        u.set({ ...FC0(f.t), ...f.p });
        x.connect(u.I);
        x = u.O;
        return u;
      });
    x.connect(b);
  };
  Object.keys(ends).forEach(wire);
  const SR =
    new Map(); /* figyelem a dallamon: amíg szól, az akkord, a szőnyeg, az arpeggio közepe és a visszhang kicsit lejjebb megy; a basszus felhangokat kap, hogy telefonon is hallatsszon */
  const FO = [];
  if (!EC(c)) {
    const ab = c.createWaveShaper(),
      lp = c.createBiquadFilter(),
      lv = c.createWaveShaper();
    ab.curve = ABS;
    lp.type = 'lowpass';
    lp.frequency.value = 7;
    lp.Q.value = 0.5;
    lv.curve = LEV;
    N.mel.vol.connect(ab);
    ab.connect(lp);
    lp.connect(lv);
    for (const [t] of TR)
      if (t == 'acc' || (t[0] == 'x' && !isPc(t) && !/drum|voc/.test((layOf(t) || {}).k))) {
        const o = N[t],
          e = c.createBiquadFilter(),
          a = c.createGain();
        e.type = 'peaking';
        e.frequency.value = 1500;
        e.Q.value = 0.5;
        o.pan.disconnect();
        o.pan.connect(e);
        e.connect(dk);
        lv.connect(a);
        a.connect(e.gain);
        FO.push([a, -5]);
      }
    {
      const a = c.createGain();
      lv.connect(a);
      a.connect(dw.gain);
      FO.push([a, 0, 1]);
    }
    {
      const h = c.createBiquadFilter(),
        w = c.createWaveShaper(),
        l = c.createBiquadFilter(),
        h2 = c.createBiquadFilter(),
        a = c.createGain();
      h.type = 'highpass';
      h.frequency.value = 70;
      w.curve = HARM;
      h2.type = 'highpass';
      h2.frequency.value = 280;
      l.type = 'lowpass';
      l.frequency.value = 2400;
      N.bass.vol.connect(h);
      h.connect(w);
      w.connect(h2);
      h2.connect(l);
      l.connect(a);
      a.connect(dk);
      FO.push([a, 0.16]);
    }
  }
  const B = {
    T,
    M,
    px,
    cov: (c == ac && !pre) || c.useL ? {} : null,
    slice(t, b, off, z, d, last) {
      const s = c.createBufferSource(),
        e = c.createGain();
      s.buffer = b;
      s.loop = true;
      e.gain.setValueAtTime(0, z);
      e.gain.linearRampToValueAtTime(1, z + 0.004);
      e.gain.setValueAtTime(1, z + d - (last ? 0.03 : 0));
      e.gain.linearRampToValueAtTime(0, z + d + (last ? 0 : 0.004));
      s.connect(e);
      e.connect(T[t]);
      s.start(z, off % b.duration);
      s.stop(z + d + 0.02);
      SR.set(s, e);
      s.onended = () => {
        SR.delete(s);
        e.disconnect();
      };
    },
    cut(w) {
      for (const [s, e] of SR)
        try {
          if (w) {
            e.gain.cancelScheduledValues(w - 0.001);
            e.gain.setTargetAtTime(0, w, 0.004);
            s.stop(w + 0.04);
          } else s.stop();
        } catch (x) {}
      SR.clear();
      if (this.cov) this.cov = {};
    },
    main(v, z) {
      if (v !== ml) {
        const up = v - ml > 0.3,
          dn = ml - v > 0.4;
        ml = v;
        me.gain.setTargetAtTime(v, z, up ? 0.002 : dn ? 0.03 : st() / 2);
      }
    },
    auto(t, f, v, z) {
      const o = N[t];
      if (o.lf !== f) {
        o.lf = f;
        o.au.frequency.setTargetAtTime(Math.min(f, 20000), z, st() / 2);
      }
      if (o.lv !== v) {
        o.lv = v;
        o.ag.gain.setTargetAtTime(v, z, st() / 2);
      }
    },
    wire,
    tune(t, f) {
      const u = (U[t] || []).find((u) => u.f == f.id);
      if (u) u.set({ ...FC0(f.t), ...f.p });
    },
    sync() {
      for (const t in U)
        U[t].forEach((u) => {
          const f = (S.fxc[t] || []).find((f) => f.id == u.f);
          if (f) u.set({ ...FC0(f.t), ...f.p });
        });
    },
    duck(t) {
      const a = S.sc / 100;
      if (a) {
        dk.gain.setTargetAtTime(1 - a * 0.97, t, 0.006);
        dk.gain.setTargetAtTime(1, t + 0.045, Math.min(0.11, st() * 0.42));
      }
    },
    set() {
      for (const [t] of TR) {
        const o = N[t],
          q = S.ch[t];
        const hv = !!(pre || hear(t)),
          gv = hv ? (S.mix[t] / 70) ** 1.6 : 0,
          P = o.vol.gain;
        if (!pre && c == ac && on && o.hv != null && o.hv != hv) {
          const w = qTime();
          P.cancelScheduledValues(0);
          P.setValueAtTime(o.gv, c.currentTime);
          P.setTargetAtTime(gv, w, 0.004);
          o.pw = w;
        } else if (!(o.pw > c.currentTime)) {
          P.cancelScheduledValues(0);
          P.setValueAtTime(gv, c.currentTime);
        }
        o.hv = hv;
        o.gv = gv;
        for (const e of ['lo', 'mid', 'hi']) o[e].gain.value = q[e];
        const [ch, cf, cg, cq] = clnP(t);
        o.ch.frequency.value = ch;
        o.cp.frequency.value = cf;
        o.cp.gain.value = cg;
        o.cp.Q.value = cq;
        if (o.pan.pan) o.pan.pan.value = q.pan / 100;
        o.rs.gain.value = q.rs / 100;
        o.es.gain.value = q.es / 100;
      }
      mg.gain.value = (S.master / 85) ** 1.6;
      d.delayTime.value = Math.min(1.9, 90 / S.bpm / 2);
      dw.gain.value = S.echo / 160;
      for (const [a, v, e] of FO) a.gain.value = S.fo ? (e ? (-0.55 * S.echo) / 160 : v) : 0;
      const cl = !!S.cln;
      rw.gain.value = (S.rev / 110) * (cl ? 0.8 : 1);
      if (cl !== zc) {
        zc = cl;
        zl.frequency.value = cl ? 300 : 10;
        zh.frequency.value = cl ? 9000 : 20000;
        zd.frequency.value = cl ? 160 : 10;
        cv.buffer = cl ? clnIr(c, EC(c)) : ir;
      }
    },
    disconnect() {
      me.disconnect();
      if (px) px.O.disconnect();
      for (const t in U) U[t].forEach((u) => u.kill());
    },
  };
  B.set();
  return B;
};
