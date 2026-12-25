// Wagnarok — every sound is synthesised here; there are no audio files.
const Snd = {
  ac: null, on: true, music: null, step: 0, next: 0,
  init() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => { }); return; }
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      this.ac = new A(); this.out = this.ac.createGain(); this.out.gain.value = this.on ? .5 : 0; this.out.connect(this.ac.destination);
      this.mus = this.ac.createGain(); this.mus.gain.value = .3; this.mus.connect(this.out);
      const n = this.ac.createBuffer(1, this.ac.sampleRate * .5, this.ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
      setInterval(() => this.tick(), 90);
    } catch (e) { this.ac = null; }
  },
  setOn(v) { this.on = v; if (this.ac) this.out.gain.setTargetAtTime(v ? .5 : 0, this.ac.currentTime, .03); },
  tone(f, dur, o = {}) {
    if (!this.ac) return; const a = this.ac, t = o.at || a.currentTime + (o.d || 0), g = a.createGain(), s = a.createOscillator();
    s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || .25, t + (o.atk || .008)); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    let n = s; if (o.lp) { const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; n.connect(l); n = l; }
    if (o.vib) { const v = a.createOscillator(), vg = a.createGain(); v.frequency.value = 6; vg.gain.value = f * .012; v.connect(vg); vg.connect(s.frequency); v.start(t); v.stop(t + dur); }
    n.connect(g); g.connect(o.bus || this.out); s.start(t); s.stop(t + dur + .03);
  },
  hiss(dur, o = {}) {
    if (!this.ac) return; const a = this.ac, t = o.at || a.currentTime + (o.d || 0), s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    s.buffer = this.noise; s.loop = true; f.type = o.t || 'lowpass'; f.frequency.setValueAtTime(o.f || 900, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(o.v || .3, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(o.bus || this.out); s.start(t); s.stop(t + dur);
  },
  fid(f, dur, o = {}) { if (o.bus) { this.tone(f, dur * .8, { type: 'square', lp: 5200, atk: .004, v: .1, at: o.at, bus: o.bus }); return; } this.tone(f, dur, { type: 'sawtooth', lp: 2300, vib: 1, atk: .03, v: .13, ...o }); this.tone(f * 2.002, dur * .8, { type: 'triangle', atk: .03, v: .04, ...o }); },
  play(n) {
    if (!this.ac) return;
    const S = this;
    ({
      fizz: () => { S.hiss(.5, { f: 3200, to: 7000, t: 'highpass', v: .3 }); S.tone(300, .3, { to: 900, type: 'sine', v: .12 }); }, fire: () => { S.hiss(.55, { f: 500, to: 1900, v: .5 }); S.tone(90, .4, { to: 50, type: 'sawtooth', lp: 500, v: .3 }); }, switch: () => { S.tone(1500, .03, { type: 'square', lp: 5000, v: .16 }); S.tone(900, .04, { d: .05, type: 'square', lp: 4000, v: .14 }); },
      sunfall: () => { S.tone(880, 1.6, { to: 60, v: .3 }); S.hiss(1.6, { f: 5000, to: 200, v: .4 }); [0, .5, 1].forEach(d => S.tone(70, .5, { d: 1.2 + d * .3, to: 38, type: 'square', lp: 300, v: .5 })); }, thaw: () => [392, 494, 587, 740, 784, 988, 1175].forEach((f, i) => S.tone(f, .7, { type: 'sine', d: i * .14, v: .12 })), nail: () => { S.tone(1900, .06, { type: 'square', lp: 6000, v: .2 }); S.hiss(.06, { f: 2500, v: .3 }); },
      jump: () => S.tone(300, .16, { to: 620, v: .16 }), land: () => S.hiss(.07, { f: 400, v: .12 }), swap: () => { S.tone(660, .07, { v: .13 }); S.tone(990, .09, { d: .05, v: .13 }); },
      apple: () => { S.tone(880, .09, { v: .14 }); S.tone(1320, .15, { d: .06, v: .14 }); }, sock: () => [523, 659, 784, 1047].forEach((f, i) => S.tone(f, .25, { d: i * .08, v: .18 })),
      smash: () => { S.hiss(.28, { f: 1800, to: 120, v: .6 }); S.tone(130, .25, { to: 45, v: .5, type: 'square', lp: 500 }); }, whiff: () => S.hiss(.12, { f: 700, to: 2200, v: .12, t: 'bandpass' }),
      hurt: () => { S.tone(420, .22, { to: 160, type: 'square', lp: 1400, v: .18 }); }, fall: () => S.tone(700, .5, { to: 90, v: .2 }), sight: () => [1047, 1319, 1568, 2093, 2637].forEach((f, i) => S.tone(f, .5, { type: 'sine', d: i * .05, v: .09 })),
      lining: () => [523, 784, 1047].forEach((f, i) => S.tone(f, .4, { type: 'sine', d: i * .07, v: .16 })), boing: () => { S.tone(180, .34, { to: 780, type: 'sine', v: .3 }); }, throw: () => { S.hiss(.3, { f: 500, to: 2600, t: 'bandpass', v: .3 }); S.tone(260, .5, { to: 1100, v: .14 }); },
      build: () => [0, .07, .16].forEach((d, i) => S.tone(1400 + i * 300, .05, { d, type: 'square', lp: 4000, v: .1 })), bot: () => { S.tone(1200, .06, { type: 'square', lp: 3000, v: .07 }); S.tone(1600, .08, { d: .08, type: 'square', lp: 3000, v: .07 }); },
      lever: () => { S.tone(220, .08, { type: 'square', lp: 900, v: .3 }); S.tone(330, .12, { d: .09, type: 'square', lp: 900, v: .3 }); }, gate: () => S.hiss(.5, { f: 300, v: .35 }), gong: () => [98, 147, 233, 311].forEach((f, i) => S.tone(f, 2.2 - i * .3, { type: 'sine', v: .3 - i * .05 })),
      fury: () => { [523, 659, 784, 1047].forEach((q, i) => setTimeout(() => S.tone(q, .16, { type: 'square', v: .16 }), i * 75)); S.hiss(.06, { f: 2600, v: .2 }); }, bark: () => { S.tone(240, .13, { to: 110, type: 'sawtooth', lp: 1300, v: .5 }); S.hiss(.1, { f: 900, v: .3 }); }, yip: () => S.tone(620, .16, { to: 980, type: 'sawtooth', lp: 2200, v: .22 }),
      howl: () => S.tone(210, 1.3, { to: 420, type: 'sawtooth', lp: 1000, vib: 1, atk: .3, v: .28 }), poof: () => S.hiss(.22, { f: 1400, to: 300, v: .25 }), page: () => S.tone(520, .05, { v: .08 }), no: () => S.tone(190, .15, { type: 'square', lp: 700, v: .15 }),
      win: () => [392, 494, 587, 784, 587, 784, 988].forEach((f, i) => S.fid(f, .32, { d: i * .13, v: .15 })), crack: () => { S.tone(900, .4, { to: 200, type: 'square', lp: 3000, v: .18 }); S.hiss(.4, { f: 5000, to: 600, t: 'highpass', v: .25 }); }, moo: () => { S.tone(150, .9, { to: 105, type: 'sawtooth', lp: 700, vib: 1, atk: .1, v: .4 }); }, honk: () => { S.tone(330, .3, { type: 'square', lp: 1300, v: .2 }); S.tone(415, .3, { type: 'square', lp: 1300, v: .2 }); },
    })[n]?.();
  },
  // Makhild's jig, while the button is held
  jig: [0, 2, 4, 7, 4, 2, 4, 5, 4, 2, 0, 2, 4, 9, 7, 4], ji: 0, jt: 0,
  fiddle(dt) { this.jt -= dt; if (this.jt <= 0) { this.jt = .135; const sc = [0, 2, 3, 5, 7, 9, 10], n = this.jig[this.ji++ % 16]; this.fid(440 * 2 ** ((sc[n % 7] + 12 * Math.floor(n / 7)) / 12), .2, { v: .17 }); } },
  // background tunes: [semitones above root, or null] per eighth note
  tunes: {
    midgard: { bpm: 104, root: 147, m: [0, , 7, , 5, 3, 2, , 0, , 3, 5, 7, , , , 10, , 7, , 5, 3, 5, , 3, 2, 0, -2, 0, , , ,], b: [0, 0, -4, -2] },
    nifl: { bpm: 84, root: 175, m: [7, , , 3, , , 2, , 0, , , , -2, , , , 3, , , 7, , , 10, , 9, , 7, , , , , ,], b: [0, -4, -7, -2] },
    musp: { bpm: 126, root: 123, m: [0, 0, 3, 0, 5, , 3, , 0, 0, 3, 0, 6, , 5, , 0, 0, 3, 0, 5, , 7, 8, 7, , 5, , 3, , 0, ,], b: [0, 0, -2, 1] },
    bifrost: { bpm: 150, root: 165, m: [0, 4, 7, 12, , 11, 7, , 9, , 7, 4, 2, , , , 0, 4, 7, 12, , 14, 16, , 14, 12, 11, 7, 12, , , ,], b: [0, -3, 5, 7] },
    boss: { bpm: 138, root: 110, m: [0, , 0, 3, , 0, 6, 5, 0, , 0, 3, , 7, 6, 3, 0, , 0, 3, , 0, 10, 8, 7, , 6, , 3, , 2, ,], b: [0, 0, 1, -2] },
    town: { bpm: 112, root: 196, m: [0, , 4, 5, 7, , 4, , 9, , 7, 5, 4, , , , 2, , 4, 5, 7, , 9, 7, 5, , 4, 2, 0, , , ,], b: [0, 5, 7, 0] },
    feast: { bpm: 132, root: 196, m: [0, 2, 4, 5, 7, , 7, 9, 7, 5, 4, , 0, 4, 7, , 9, 9, 7, 5, 4, , 2, 4, 5, 4, 2, , 0, , , ,], b: [0, 5, 0, 7] },
    winter: { bpm: 78, root: 220, m: [7, , , , 3, , 2, , 0, , , , , , , , 10, , , , 7, , 5, , 3, , 5, , 7, , , ,], b: [0, -4, 3, -2] },
    final: { bpm: 96, root: 131, m: [0, , 3, , 7, , 8, , 7, , 3, , 2, , , , 0, , 3, , 7, , 12, , 11, , 8, , 7, , , ,], b: [0, -4, 5, -5] },
    dawn: { bpm: 100, root: 175, m: [0, , 4, , 7, , 9, , 12, , , , 11, , 9, , 7, , , , 4, , 5, , 7, , , , , , , ,], b: [0, 5, -3, 7] },
    title: { bpm: 92, root: 147, m: [0, , , 3, , 5, 7, , , , 10, , 9, , 7, , 5, , , 3, , 2, 3, , 0, , , , , , , ,], b: [0, -4, 3, -2] },
  },
  song(n) { if (this.music === n) return; this.music = n; this.step = 0; if (this.ac) this.next = this.ac.currentTime + .15; },
  tick() {
    const q = this.tunes[this.music]; if (!q || !this.on || document.hidden) return; const a = this.ac, e = 30 / q.bpm; if (this.next < a.currentTime - .5) this.next = a.currentTime + .1;
    while (this.next < a.currentTime + .22) {
      const i = this.step % 32, bar = Math.floor(this.step / 8) % 4, m = q.m[i], t = this.next, bus = this.mus, rep = Math.floor(this.step / 32) % 4;
      if (m != null && rep !== 3) this.fid(q.root * 2 * 2 ** (m / 12), e * 1.7, { at: t, bus, v: .2 });
      if (rep === 3 && i % 2 === 0) this.tone(q.root * 4 * 2 ** ((q.b[bar] + [0, 7, 12, 7][(i / 2) % 4]) / 12), e * 2, { at: t, bus, type: 'triangle', v: .16 });
      if (i % 4 === 0) this.tone(q.root * 2 ** (q.b[bar] / 12) * (i % 8 ? 1 : .5), e * 3, { at: t, bus, type: 'triangle', v: .42 });
      if (i % 8 === 0) this.tone(80, .16, { at: t, bus, to: 40, type: 'sine', v: .8 }); if (i % 8 === 4) this.hiss(.09, { at: t, bus, f: 1900, v: .2 }); if (i % 2) this.hiss(.03, { at: t, bus, f: 6000, t: 'highpass', v: .08 });
      this.step++; this.next += e;
    }
  },
};
