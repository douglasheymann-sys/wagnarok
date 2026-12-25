// Wagnarok — the platform engine: physics, the three sisters' powers, monsters, puzzles.
const GRAV = 2000, DT = 1 / 60;
const In = { l: 0, r: 0, j: 0, a: 0, b: 0, w: 0, c: 0, jp: 0, ap: 0, bp: 0, wp: 0, cp: 0, ax: 0, ay: 0, pick: null };
const G = { mode: 'menu', t: 0, light: false, heat: 0, hot: 0, easy: true, stage: 0, shake: 0, hs: {}, parts: [], rings: [] };
const V = { w: 960, h: 540, s: 1, dpr: 1 }, cam = { x: 0, y: 0 };
const sk = k => !!Store.d.sk?.[k]; // skills: fid, sight, ham come from town jobs; fizz, comet, dream, heart come from runes
const act = () => G.hs[G.act], maxHearts = () => (G.easy ? 5 : 3) + (built('cocoa') ? 1 : 0) + (sk('heart') ? 1 : 0);
const FLOOR = 10 * T + 84; // the camera only shows this much ground, unless somebody is down in it
const camY = (y, deep) => { const m = (deep ? ROWS * T : FLOOR) - V.h; return m < 0 ? m : clamp(y, 0, m); };
const longer = (a, b) => G.easy ? b : a;

function loadPlat(cp) {
  const st = STAGES[G.stage], L = compile(st); for (const c of G.paid || []) for (let r = 0; r < ROWS; r++) if (L.g[r][c] === 'W' || L.g[r][c + 1] === 'W' || L.g[r][c - 1] === 'W') for (const k of [-1, 0, 1]) if (L.g[r][c + k] === 'W') L.g[r][c + k] = ' '; // homework already handed in
  Object.assign(G, { L, ents: L.ents, together: true, trail: [], act: G.act && cp ? G.act : 'mak', fury: 0, hid: {}, reveal: 0, plates: {}, levers: cp ? cp.levers : {}, bot: null, parts: [], rings: [], hearts: maxHearts(), inv: 0, idle: 0, apart: false, boss: null, cool: {}, chunks: {}, hint: null, over: false, wonT: 0, light: !!cp?.light, heat: 0, hot: 0, solo: null, helper: null, shots: [], ice: {}, wait: false, rg: 0, deep: false, sink: null, tut: !!st.tut, stuck: 0, stepK: -1, stepN: -1, memory: '' });
  if (!cp) { G.cp = null; G.got = new Set(); G.fired = new Set(); G.newSocks = new Set(); G.falls = 0; }
  const s = cp || L.start;
  for (const id of IDS) G.hs[id] = { id, x: s.x, y: s.y, w: 30, h: 46, vx: 0, vy: 0, ground: true, face: 1, coy: 0, buf: 0, run: 0, rx: s.x, ry: s.y, ox: 0, oy: 0, actT: 0, act: null, safe: { x: s.x, y: s.y } };
  if (cp) { L.gongs.forEach(g => { if (g.n <= cp.n) g.rung = true; }); G.ents.forEach(e => { if (e.type === 'pup' && e.x < cp.x + 60) e.dead = 1; }); }
  for (let k = 22; k >= 0; k--) G.trail.push({ x: Math.max(6, s.x - k * 3), y: s.y, g: true }); IDS.filter(i => i !== G.act).forEach((id, k) => { const h = G.hs[id]; h.rx = h.x = Math.max(6, s.x - (k + 1) * 28); });
  if (st.kind === 'boss') { G.boss = st.exam ? new Exam() : st.dog === 'solo' ? new Howler(st) : new Wolf(st.dog, st.tut); if (cp && cp.hits) G.boss.hits = cp.hits; }
  cam.x = clamp(s.x - V.w * .4, 0, L.w * T - V.w); cam.y = camY(s.y - V.h * .6);
  UI.hud(true);
}

// ---------- tiles and collision
const tileAt = (c, r) => r < 0 || r >= ROWS ? ' ' : c < 0 || c >= G.L.w ? '#' : G.L.g[r][c];
function solid(c, r, b) {
  const q = tileAt(c, r);
  switch (q) {
    case '#': case 'X': case 'R': return true;
    case 'h': return G.hid[c + ',' + r] > 0;
    case 'v': return !(b && b.bot);
    case 'L': case 'M': case 'N': return !G.levers[q.toLowerCase()];
    case 'P': case 'Q': return !G.plates[q.toLowerCase()];
    case 'K': return true; case '1': return !!G.levers.l; case '2': return !!G.levers.m; case '3': return !!G.levers.n; case '4': return !!G.levers.o; case 'W': case 'Z': case 'O': return true;
    case '5': return !!G.levers.solo; case '8': return G.light; case '9': return !G.light;
  }
  return false;
}
function hits(b, x, y) {
  const out = [], e = .01, c0 = Math.floor((x + e) / T), c1 = Math.floor((x + b.w - e) / T), r0 = Math.floor((y + e) / T), r1 = Math.floor((y + b.h - e) / T);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (solid(c, r, b)) out.push({ x: c * T, y: r * T, w: T, h: T, k: c + ',' + r, c, r });
  for (const q of G.ents) if (q.type === 'crate' && q !== b && x + b.w > q.x + e && x < q.x + q.w - e && y + b.h > q.y + e && y < q.y + q.h - e) out.push({ x: q.x, y: q.y, w: q.w, h: q.h, k: q, crate: q });
  return out;
}
function moveX(b, dx) {
  if (!dx) return null; const was = hits(b, b.x, b.y).map(q => q.k), now = hits(b, b.x + dx, b.y).filter(q => !was.includes(q.k));
  if (!now.length) { b.x += dx; return null; }
  let n = now[0]; for (const q of now) if (dx > 0 ? q.x < n.x : q.x + q.w > n.x + n.w) n = q;
  b.x = dx > 0 ? n.x - b.w : n.x + n.w; return n;
}
function moveY(b, dy) {
  const was = hits(b, b.x, b.y).map(q => q.k), now = hits(b, b.x, b.y + dy).filter(q => !was.includes(q.k));
  if (dy > 0) { const r0 = Math.floor((b.y + b.h - .01) / T) + 1, r1 = Math.floor((b.y + b.h + dy - .01) / T); for (let r = r0; r <= r1; r++) for (let c = Math.floor((b.x + .01) / T); c <= Math.floor((b.x + b.w - .01) / T); c++) if (tileAt(c, r) === '=') now.push({ x: c * T, y: r * T, w: T, h: T, k: 0 }); }
  if (!now.length) { b.y += dy; b.ground = false; return null; }
  let n = now[0]; for (const q of now) if (dy > 0 ? q.y < n.y : q.y + q.h > n.y + n.h) n = q;
  if (dy > 0) { b.y = n.y - b.h; b.ground = true; } else b.y = n.y + n.h;
  b.vy = 0; return n;
}
const mid = b => [b.x + b.w / 2, b.y + b.h / 2];
const over = (a, b, m = 0) => a.x < b.x + b.w + m && a.x + a.w > b.x - m && a.y < b.y + b.h + m && a.y + a.h > b.y - m;
const entBox = (e, w = T, h = T) => ({ x: e.x + (T - w) / 2, y: e.y + T - h, w, h });
const dist = (a, b) => { const [x, y] = mid(a), [u, v] = mid(b); return Math.hypot(x - u, y - v); };
const sees = e => !e.ghost || e.seen > 0;

// ---------- particles
function puff(x, y, n, col, o = {}) { if (G.parts.length > 260) return; for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * (o.v || 160); G.parts.push({ x, y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 500, l: rnd(.3, .8) * (o.l || 1), L: .8, r: rnd(2, 6) * (o.r || 1), c: Array.isArray(col) ? pick(col) : col, k: o.k }); } }
function stepParts(dt) { G.parts = G.parts.filter(p => (p.l -= dt) > 0); for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } G.rings = G.rings.filter(q => (q.t += dt) < q.d); }
const ring = (x, y, R, d, col) => G.rings.push({ x, y, R, d, col, t: 0 });

// ---------- together / apart
function split() {
  if (!G.together) return; G.together = false; G.apart = false; G.wait = false; G.rg = 0; const a = act();
  IDS.filter(i => i !== G.act).forEach((id, k) => { const h = G.hs[id], rx = h.rx, ry = h.ry; Object.assign(h, { x: a.x, y: a.y, vx: 0, vy: 0, ground: a.ground, thrown: false, bounced: false });
    const step = -a.face * 24 * (k + 1), t = { ...h }; if (!moveX(t, step) && a.ground && (solid(Math.floor((t.x + 4) / T), Math.floor((t.y + t.h + 4) / T), t) && solid(Math.floor((t.x + 26) / T), Math.floor((t.y + t.h + 4) / T), t))) h.x = t.x;
    h.ox = rx - h.x; h.oy = ry - h.y; h.safe = { ...a.safe }; });
}
// Could a regular-sized Wagner run from a to b? Steps up to two blocks and small gaps are fine; three-block walls are not.
const stands = (c, r) => !solid(c, r) && !'~^'.includes(tileAt(c, r)) && (solid(c, r + 1) || tileAt(c, r + 1) === '=');
function route(a, b) {
  const at = h => { const r = Math.floor((h.y + h.h - 5) / T); for (const x of [15, 4, 26]) { const c = Math.floor((h.x + x) / T); if (stands(c, r)) return [c, r]; } return null; }, s = at(a), e = at(b); if (!s || !e) return null;
  const seen = new Map([[s + '', null]]), q = [s]; let n = 0;
  while (q.length && n++ < 2600) {
    const p = q.shift(), [c, r] = p; if (c === e[0] && r === e[1]) { const o = []; let k = p; while (k) { o.push(k); k = seen.get(k + ''); } return o.reverse(); }
    const go = (x, y) => { const k = x + ',' + y; if (y >= 0 && !seen.has(k)) { seen.set(k, p); q.push([x, y]); } };
    for (const d of [-1, 1]) {
      for (let u = 0; u <= 2; u++) { if (solid(c, r - u)) break; if (stands(c + d, r - u)) go(c + d, r - u); }
      for (let g = 1; g <= 3; g++) { const x = c + d * g; if (solid(x, r) || (g > 1 && solid(x, r - 1))) break; if (stands(x, r)) { go(x, r); break; } if (g > 1 && stands(x, r - 1)) go(x, r - 1); for (let y = r + 1; y < ROWS; y++) { if (solid(x, y)) break; if (stands(x, y)) { go(x, y); break; } } }
    }
  }
  return null;
}
function gather(force) { // the others run to whoever is leading, if they can get there on their own
  const a = act(), paths = {}; if (!force) for (const id of IDS) if (id !== G.act) { const h = G.hs[id]; if (dist(a, h) < 60) continue; const p = route(h, a); if (!p || p.length > 90) return false; paths[id] = p; }
  G.together = true; G.apart = false; G.wait = false; G.trail = [{ x: a.x, y: a.y, g: true }];
  for (const id of IDS) if (id !== G.act) { const h = G.hs[id]; h.walk = (paths[id] || []).map(([c, r]) => [c * T + 9, r * T + 2]); h.hoist = null; }
  return true;
}
// Nobody gets left behind by accident: if the others can run to the leader, they do it on their own.
// They only stay put when you told them to, when there's a wall in the way, or when the leader just dropped down off one.
function comeAlong(dt) {
  const a = act(); if (G.together || G.wait || !a.ground || a.dash > 0 || (G.rg += dt) < .55) return; G.rg = .2; const o = IDS.filter(i => i !== G.act).map(i => G.hs[i]);
  if (o.some(h => h.hoist || !h.ground || (a.y - h.y > 2.4 * T && Math.abs(a.x - h.x) < 6 * T))) return; if (gather()) { Snd.play('swap'); UI.who(); }
}
// Katla climbs where the others can't follow: they wait at the bottom until she pulls them up
function leaveBelow(h) { const g = h.lastG; if (route({ ...h, x: g.x, y: g.y }, h)) return; split(); for (const id of IDS) if (id !== G.act) { const s = G.hs[id], k = IDS.filter(i => i !== G.act).indexOf(id); Object.assign(s, { x: g.x - k * 6, y: g.y, vy: 0, safe: { ...g } }); const t = { ...s }; if (!moveX(t, -h.face * 26 * k)) s.x = t.x; s.ox = s.rx - s.x; s.oy = s.ry - s.y; } bubble(pick(['mak', 'kar']), pick(['Um. Katla? We’re still down here.', 'Not all of us can jump like that!', 'Little help? Big sister? HELP?'])); UI.who(); }
function hoistable(h) { if (G.together || h.id !== 'kat' || !h.ground) return null; return IDS.filter(i => i !== 'kat').map(i => G.hs[i]).filter(s => !s.hoist && s.y - h.y > 1.4 * T && s.y - h.y < 4.5 * T && Math.abs(s.x - h.x) < 175).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; }
function hoist(h, s) {
  const d = Math.sign(s.x - h.x) || -h.face; h.face = d; h.act = 'hoist'; h.actT = .8; const t = { ...h, vx: 0 }; moveX(t, -d * 30);
  s.hoist = { t: 0, x0: s.x, y0: s.y, x1: t.x, y1: h.y, top: h.y - 34 }; s.ox = s.oy = 0; Snd.play('throw'); bubble('kat', pick(['HEAVE!', 'Up you get!', 'I’ve got you. I ALWAYS have you.', 'What do they FEED you?', 'Hup! Next!'])); puff(h.x + 15, h.y + 40, 6, '#fff');
}
function stepHoist(s, dt) { const q = s.hoist; q.t += dt * 1.7; const k = clamp(q.t, 0, 1); s.y = k < .7 ? lerp(q.y0, q.top, k / .7) : lerp(q.top, q.y1, (k - .7) / .3); s.x = k < .6 ? q.x0 : lerp(q.x0, q.x1, (k - .6) / .4); s.rx = s.x; s.ry = s.y; s.ox = s.oy = 0; s.ground = false; if (k >= 1) { s.hoist = null; s.ground = true; s.vy = 0; s.safe = { x: s.x, y: s.y }; Snd.play('land'); UI.who(); } }
function swapTo(id) {
  if (id === G.act || !G.hs[id] || G.over || G.hs[id].hoist) return; const a = act(), b = G.hs[id];
  if (G.together) { const rx = b.rx, ry = b.ry; Object.assign(b, { x: a.x, y: a.y, vx: a.vx, vy: a.vy, ground: a.ground, face: a.face, coy: a.coy, bounced: a.bounced, thrown: false, safe: { ...a.safe } }); b.ox = rx - b.x; b.oy = ry - b.y; }
  a.act = null; a.actT = 0; G.act = id; G.idle = 0; G.rg = -.6; Snd.play('swap'); UI.who();
}
function saveMid(cp) { Store.d.mid = { v: 5, s: STAGES[G.stage].id, cp, act: G.act, got: [...G.got], paid: [...(G.paid || [])] }; Store.save(); }
function bubble(who, t, o) { UI.bubble(who, t, o); }

// ---------- getting bonked
function hurt(dir) {
  if (Movie.on || G.inv > 0 || G.over || G.sink) return; const a = act(); G.inv = 1.6; if (G.tut) { Snd.play('land'); G.inv = 1.1; a.vy = -260; a.vx = dir * 160; a.stun = .15; puff(...mid(a), 16, ['#6b3a20', '#8f5230', '#d9a066'], { up: 120 }); if (!(G.cool.mud > 0)) { G.cool.mud = 5; bubble(G.act, pick(['Ptoo! MUD!', 'Now I need a bath!', 'He got me! He’s got good AIM!'])); } return; } Snd.play('hurt'); a.vy = -420; a.vx = dir * 330; a.stun = .25; a.thrown = false; if (!calm) G.shake = .25; puff(...mid(a), 8, ['#fff', '#ffd84a']); lose();
}
function snack() { // one of Bino's cookies saves the day, automatically
  if (!(Store.d.snack > 0)) return false; Store.d.snack--; G.hearts = maxHearts(); Store.save(); UI.stats(); Snd.play('lining'); bubble(G.act || 'kat', pick(['*CRUNCH* Bino’s emergency cookie! I’m BACK!', '*chomp* Is that CARROT? I feel AMAZING.', '*munch* I was saving that. Worth it.'])); if (G.mode === 'plat') puff(...mid(act()), 24, ['#ff5f8a', '#ffd23f', '#fff'], { k: 'heart', g: -60 }); return true;
}
function lose() {
  if (G.tut || Movie.on) return; // bath day: nobody gets hurt, they just get wet
  G.hearts--; UI.stats(); if (G.hearts > 0) { if (G.hearts === 1) Snd.play('no'); return; } if (snack()) return;
  G.over = true; G.lost = (G.lost || 0) + 1; Snd.song(null); Snd.play('sunfall'); UI.toast('Oof!'); bubble('teach', pick(QUIPS.out)); const b = G.boss; if (b && G.cp && b.hits) { G.cp.hits = Math.max(0, G.easy ? b.hits - 1 : 0); saveMid(G.cp); }
  setTimeout(() => { if (G.mode === 'plat') UI.wipe(() => { loadPlat(G.cp || { ...G.L.start, n: -1, levers: {} }); Snd.song(STAGES[G.stage].song); if (b) bubble(b.exam ? 'teach' : b.kind, b.exam ? 'You came BACK? Nobody comes back.' : 'Grrr… *a little more ice creeps over him*'); }); }, 1500);
}
function pit() {
  if (G.over || G.sink) return; const a = act(), wet = tileAt(Math.floor((a.x + 15) / T), 11) === '~'; Snd.play('fall'); G.falls++; G.sink = { t: .62, x: a.x, y: a.y, wet }; a.vx = 0; puff(a.x + 15, wet ? 11 * T + 12 : ROWS * T - 10, 26, wet ? [WORLDS[STAGES[G.stage].world].haz[0], '#fff'] : ['#8f5230', '#fff'], { up: 330, v: 170 });
}
function stepSink(dt) {
  const a = act(), q = G.sink; q.t -= dt; a.y += (q.wet ? 95 : 300) * dt; a.rx = a.x; a.ry = a.y; if (q.wet && Math.random() < .5) puff(a.x + 15 + rnd(-10, 10), 11 * T + 16, 1, '#ffffff', { v: 40, up: 60, g: 200 }); if (G.together) for (const id of IDS) if (id !== G.act) G.hs[id].moving = false; if (q.t > 0) return;
  G.sink = null; a.x = a.safe.x; a.y = a.safe.y; a.vx = a.vy = 0; a.thrown = false; a.rx = a.x; a.ry = a.y; a.ox = a.oy = 0; G.inv = 1.5; if (G.together) G.trail = [{ x: a.x, y: a.y, g: true }]; puff(a.x + 15, a.y + 20, 10, ['#8fdcf5', '#fff'], { up: 100 });
  if (G.falls % 2 === 1 && !G.tut) bubble('teach', pick(QUIPS.pit)); lose();
}

// ---------- one tick of the platform game
function stepPlat(dt) {
  G.t += dt; const L = G.L, st = STAGES[G.stage];
  if (In.pick) { if (!G.sink) swapTo(In.pick); In.pick = null; }
  for (const k in G.cool) G.cool[k] -= dt; G.inv -= dt; G.shake = Math.max(0, G.shake - dt);
  heatStep(dt);
  if (G.fury > 0 && (G.fury -= dt) <= 0) bubble('kat', 'Huh. That came undone. Good thing I carry a HAMMER.');
  for (const k in G.hid) if ((G.hid[k] -= dt) <= 0) delete G.hid[k]; G.reveal -= dt;
  if (G.sink) stepSink(dt); else if (!G.over) stepHero(act(), dt);
  // the other two
  if (G.sink) { } else if (G.together) follow(dt); else for (const id of IDS) if (id !== G.act) { const h = G.hs[id]; if (h.hoist) { stepHoist(h, dt); continue; } h.vx = 0; h.vy = Math.min(h.vy + GRAV * dt, 900); moveY(h, h.vy * dt); if (h.y > ROWS * T || '~^'.includes(tileAt(Math.floor((h.x + 15) / T), Math.floor((h.y + 40) / T)))) { h.x = h.safe.x; h.y = h.safe.y; h.vy = 0; } h.moving = false; }
  for (const id of IDS) { const h = G.hs[id]; if (!G.together || id === G.act) { h.ox *= .8; h.oy *= .8; h.rx = h.x + h.ox; h.ry = h.y + h.oy; } if ((h.actT -= dt) <= 0 && h.act !== 'fiddle') h.act = null; }
  comeAlong(dt);
  stepBot(dt); stepHelper(dt); stepShots(dt); stepIce(dt); G.ents.forEach(e => stepEnt(e, dt)); G.ents = L.ents = G.ents.filter(e => !e.dead);
  // plates
  const was = { ...G.plates }; G.plates = {};
  for (const e of G.ents) if (e.type === 'plate') { const b = { x: e.x + 2, y: e.y + 34, w: 44, h: 16 }, on = [act(), ...(G.together ? [] : IDS.map(i => G.hs[i])), G.bot, ...G.ents.filter(q => q.type === 'crate' || q.type === 'foe')].some(q => q && q.h && over(q, b)); e.on = on; if (on) G.plates[e.ch] = true; if (on !== !!was[e.ch]) { Snd.play('lever'); Snd.play('gate'); } }
  for (const k of ['p', 'q']) if (was[k] && !G.plates[k]) { const g = k.toUpperCase(); if ([...IDS.map(i => G.hs[i]), G.bot, ...G.ents.filter(q => q.type === 'foe')].some(b => b && touchTile(b, g))) G.plates[k] = true; }
  if (G.boss) G.boss.step(dt);
  coach(dt);
  // story beats
  const col = act().x / T; for (const s of L.says) { const key = s.c + s.t; if (Math.abs(col - s.c) < 1.2 && !G.fired.has(key)) { G.fired.add(key); bubble(s.who, s.t); } }
  const dm = L.demos.find(q => !G.fired.has('demo' + q.c) && col > q.c && col < q.c + 6); if (dm && act().ground) { G.fired.add('demo' + dm.c); talk([say(dm.who, dm.t, { demo: dm.k })]); }
  // cameras
  const a = act(), tx = clamp(G.boss?.exam ? clamp(14 * T - V.w / 2, a.x + 15 - V.w * .86, a.x + 15 - V.w * .14) : G.boss ? clamp((a.x + G.boss.x) / 2 - V.w / 2, a.x - V.w * .8, a.x - V.w * .2) : a.x + 15 - V.w * .44 + a.face * V.w * .05, 0, L.w * T - V.w); if (a.ground || G.sink) G.deep = !!G.sink || a.y + a.h > 10 * T + 14; const ty = camY(a.y + 23 - V.h * .58, G.deep);
  { const w = readable(a); UI.verb(G.boss?.canHug?.(a) ? 'Hug' : w ? 'Fix it' : hoistable(a) ? 'Hoist' : null); }
  cam.x += (tx - cam.x) * Math.min(1, dt * 5); cam.y += (ty - cam.y) * Math.min(1, dt * 5); stepParts(dt);
  // idle chatter
  if (In.l || In.r || In.j || In.a || In.b) G.idle = 0; else if ((G.idle += dt) > 16) { G.idle = -14; const q = pick(QUIPS.idle); bubble(q[0], q[1]); }
  In.jp = In.ap = In.bp = In.wp = In.cp = 0;
}
const STEPS = ['fiddle', 'bot', 'boot', 'sight', 'fury', 'smash', 'fire', 'hug']; // how far into a round you've got
const MEM = { fiddle: ['kar', 'Remember bath day? He got so quiet when Makhild played.'], bot: ['kat', 'Bath day. What did he drop everything to chase? It went BEEP.'], boot: ['mak', 'This morning he yawned at Boltr… right up until somebody sent Boltr FLYING.'], sight: ['mak', 'Kára found it last time. She just LOOKED.'], smash: ['kar', 'Just like the mud on his collar, Katla! One bonk!'], fury: ['mak', 'Katla’s strongest right after she FIXES something. Is anything crooked?'], fire: ['kar', 'This morning it was a popsicle. Something warm got it out!'], cool: ['kat', 'MAKHILD. The FRIDGE. Like last TIME.'], hug: ['kar', 'I know what he wants. It’s what he always wants.'] };
const WHO = { sum: ['kat', 'tA'], climb: ['kat', 'tJ'], fiddle: ['mak', 'tA'], sight: ['kar', 'tA'], smash: ['kat', 'tA'], fury: ['kat', 'tB'], bot: ['mak', 'tB'], boot: ['kat', 'tA'], fire: ['kat', 'tC'], cool: ['mak', 'tC'], hug: ['', 'tB'], jump: ['', 'tJ'], go: ['', 'dp'], hoist: ['kat', 'tB'], cape: ['kar', 'tJ'], cheer: ['kar', 'tB'], light: ['kar', 'tC'] };
function coach(dt) {
  const b = G.boss, h = act(); let k = '', wait = .5; if (b && !b.exam && !G.over && !b.free) { k = G.hot > 0 && (b.step3 === 'fire' || (G.tut && b.step3 !== 'hug')) ? 'cool' : b.step3; const at = STEPS.indexOf(k === 'cool' ? 'fire' : k); if (b.hits !== G.stepN) { G.stepN = b.hits; G.stepK = -1; G.stuck = 0; } if (at > G.stepK) { G.stepK = at; G.stuck = 0; } G.stuck += dt; if (k === 'fire' && b.bites) G.stuck = Math.min(G.stuck, 4); wait = G.tut ? 2.5 : 26 - Math.min(16, (G.lost || 0) * 8); G.memory = !G.tut && G.stuck > (G.lost ? 4 : k === 'fiddle' ? 10 : 6) && MEM[k] ? k : ''; if (G.memory && !G.fired.has('mem' + k)) { G.fired.add('mem' + k); bubble(...MEM[k]); } if (G.stuck < (k === 'hug' ? 1.2 : wait)) k = ''; }
  else { G.memory = ''; const c = h.x / T, n = !b && G.tut && G.L.nudges.find(n => c >= n[0] && c < n[1] && !(n[3] && n[3]())); k = n ? typeof n[2] === 'function' ? n[2]() : n[2] : ''; if (n && n[2] === 'fire' && G.hot > 0) k = 'cool'; }
  if (!WHO[k]) return UI.nudge(''); let [id, btn] = WHO[k]; if (k === 'hug' && b.hugs?.has(G.act)) id = IDS.find(i => !b.hugs.has(i)); UI.nudge(id && id !== G.act ? 'w_' + id : btn);
}
function touchTile(b, ch) { for (let r = Math.floor(b.y / T); r <= Math.floor((b.y + b.h - 1) / T); r++) for (let c = Math.floor(b.x / T); c <= Math.floor((b.x + b.w - 1) / T); c++) if (tileAt(c, r) === ch) return true; return false; }

function stepHero(h, dt) {
  const H = HERO[h.id], fury = h.id === 'kat' && G.fury > 0; let ix = In.r - In.l; if (ix && In.ax && Math.abs(In.ax) < .62) ix *= .55; if ((h.stun = (h.stun || 0) - dt) > 0) ix = 0;
  const fid = h.id === 'mak' && In.a && !(h.stun > 0); if (ix) { h.face = Math.sign(ix); if (!h.thrown) h.dir = Math.sign(ix); }
  if (h.dash > 0) { h.dash -= dt; h.vy = 0; h.vx = h.face * 640; h.thrown = false; if (moveX(h, h.vx * dt)) h.dash = 0; h.moving = true; h.run += .6; if (sk('fizz')) { const R = { x: h.x - 20, y: h.y - 20, w: 70, h: 80 }; for (const e of G.ents) if (e.type === 'foe' && !e.fly && e.kind !== 'troll' && sees(e) && over(e, R)) bonk(e, h.face); G.inv = Math.max(G.inv, .12); } if (Math.random() < .9) puff(h.x + 15 - h.face * 16, h.y + 34, 2, ['#8f5230', '#fff', '#fff3dc'], { v: 90, vx: -h.face * 160, g: 200 }); if (h.dash <= 0) h.vx = h.face * 260; if (G.together) G.trail.push({ x: h.x, y: h.y, g: true, f: h.face }); return; }
  let top = H.speed * (fid ? .55 : 1) * (fury ? 1.12 : 1) * (h.id === 'kat' && G.hot > 0 ? 1.25 : 1), want = ix * top, acc = h.ground ? 2600 : 1700;
  if (h.thrown) { if (!ix) want = h.dir * top; acc = 170; } if (h.stun > 0) acc = 600;
  h.vx += clamp(want - h.vx, -acc * dt, acc * dt);
  if (In.jp) h.buf = .13; h.buf -= dt; h.coy = h.ground ? .1 : h.coy - dt;
  if (h.buf > 0 && h.coy > 0) { h.vy = -H.jump; h.buf = h.coy = 0; h.ground = false; h.bounced = false; Snd.play('jump'); puff(h.x + 15, h.y + 46, 5, '#fff', { v: 70, g: 100 }); }
  h.vy += (h.vy < 0 && !In.j && !h.thrown && !h.bounced ? GRAV * 1.8 : GRAV) * dt; h.vy = Math.min(h.vy, 900);
  h.glide = h.id === 'kar' && !h.ground && h.vy > 100 && (In.j || h.thrown); if (h.glide) h.vy = Math.min(h.vy, (h.thrown ? 135 : 150) * (sk('dream') ? .68 : 1));
  const vx0 = h.vx, bl = moveX(h, h.vx * dt);
  if (bl) {
    if (bl.crate && h.ground) { if (h.id === 'kat') { const c = bl.crate; if (!moveX(c, Math.sign(vx0) * 105 * dt)) { h.vx = Math.sign(vx0) * 105; h.push = .1; } else h.vx = 0; } else { h.vx = 0; if (!(G.cool.np > 0)) { G.cool.np = 6; bubble(h.id, pick(QUIPS.nopush)); } } }
    else if (!h.thrown) h.vx = 0;
  }
  if (bl && !bl.crate && '89'.includes(tileAt(bl.c, bl.r)) && h.ground && Math.abs(vx0) > 40) brickJoke(tileAt(bl.c, bl.r));
  if (bl && bl.k && !bl.crate && tileAt(bl.c, bl.r) === 'W' && h.ground && !(G.cool.hw > 0)) { G.cool.hw = 1.5; UI.homeworkWall(bl.c, bl.r); }
  if (h.ground && !(h.lastG && h.lastG.x === h.x)) h.lastG = { x: h.x, y: h.y }; if (h.ground) h.noLeave = false;
  const air = !h.ground, vy0 = h.vy, py = h.y + h.h; moveY(h, h.vy * dt); if (air && h.ground && h.id === 'kat' && G.together && h.lastG && !h.noLeave && h.lastG.y - h.y > 2.45 * T) leaveBelow(h);
  if (h.ground) { if (air && vy0 > 260) { Snd.play('land'); puff(h.x + 15, h.y + 46, 4, '#fff', { v: 60, g: 100 }); } h.thrown = h.bounced = false; }
  // bouncy clouds
  for (const e of G.ents) if (e.type === 'cloud' && e.lined && h.vy > 0 && py <= e.y + 24 && h.y + h.h >= e.y + 4 && h.x + h.w > e.x + 4 && h.x < e.x + 92) { h.y = e.y - h.h; h.vy = -1130; h.bounced = true; h.noLeave = true; h.ground = false; h.thrown = false; e.sq = .3; Snd.play('boing'); puff(h.x + 15, e.y, 8, ['#fff', '#ffe98a'], { up: 40 }); }
  h.moving = Math.abs(h.vx) > 30 && !!(ix || h.thrown); h.run += Math.abs(h.vx) * dt * .062;
  if (h.x < 4) { h.x = 4; } if (h.y < -160) h.y = -160;
  // hazards and safe ground
  const c = Math.floor((h.x + 15) / T), r = Math.floor((h.y + 36) / T); if (h.y > ROWS * T - 10 || '~^'.includes(tileAt(c, r))) return pit();
  if (h.ground && !(G.inv > 0)) { const rr2 = Math.floor((h.y + h.h + 4) / T), f = x => tileAt(Math.floor(x / T), rr2) === '#'; if (f(h.x - 14) && f(h.x + 44)) h.safe = { x: h.x, y: h.y }; }
  if (G.together) { const l = G.trail[G.trail.length - 1]; if (!l || Math.abs(l.x - h.x) + Math.abs(l.y - h.y) > .5) { G.trail.push({ x: h.x, y: h.y, g: h.ground, f: h.face }); if (G.trail.length > 90) G.trail.shift(); } }
  if (In.wp) { if (G.together) { split(); G.wait = true; bubble(pick(IDS.filter(i => i !== G.act)), pick(['We’ll wait here!', 'Staying put!', 'Guarding this exact spot.'])); Snd.play('page'); UI.who(); } else if (gather()) { Snd.play('swap'); UI.who(); } else { Snd.play('no'); bubble('teach', pick(QUIPS.far)); } }
  powers(h, fid, dt);
}
function brickJoke(q) { if (G.cool.bk > 0) return; G.cool.bk = 7; const L = bag(q === '8' ? 'brick' : 'brickdark'); bubble(L[0], L[1]); }
function follow(dt) {
  const a = act(), n = G.trail.length, still = a.ground && Math.abs(a.vx) < 20;
  IDS.filter(i => i !== G.act).forEach((id, k) => {
    const h = G.hs[id]; let i = Math.max(0, n - 1 - (k + 1) * 9); if (still) while (i < n - 1 && !G.trail[i].g) i++; const p = G.trail[i] || a, ox = h.rx, oy = h.ry;
    if (h.walk?.length) { let st = 11; while (st > 0 && h.walk.length) { const [wx, wy] = h.walk[0], dx = wx - h.rx, dy = wy - h.ry, d = Math.hypot(dx, dy); if (d <= st) { h.rx = wx; h.ry = wy; st -= d; h.walk.shift(); } else { h.rx += dx / d * st; h.ry += dy / d * st; st = 0; if (Math.abs(dx) > 1) h.face = Math.sign(dx); } } h.x = p.x; h.y = p.y; h.moving = true; h.run += .5; h.ground = true; return; }
    h.rx += (p.x - h.rx) * .34; h.ry += (p.y - h.ry) * .34; h.x = p.x; h.y = p.y; const d = h.rx - ox; h.moving = Math.abs(d) > .7; h.run += Math.abs(d) * .062; if (Math.abs(d) > .5) h.face = d > 0 ? 1 : -1; else if (still) h.face = a.x >= h.rx ? 1 : -1; h.ground = p.g !== false; h.vy = (h.ry - oy) * 60;
  });
}

// ---------- the powers
function powers(h, fid, dt) {
  if (In.cp) treasure(h); if (In.bp && G.boss?.hug?.(h)) return;
  const [x, y] = mid(h), cd = (k, t) => { if (G.cool[k] > 0) return false; G.cool[k] = t; return true; };
  if (h.id === 'mak') {
    if (fid) {
      h.act = 'fiddle'; Snd.fiddle(dt); if (Math.random() < dt * 9) G.parts.push({ x: x + h.face * 20, y: y - 20, vx: rnd(-60, 60), vy: -90, g: -20, l: 1.2, L: 1.2, r: 8, c: pick(['#ffd84a', '#fff', '#8ff0e0']), k: 'note' }); if ((h.rt = (h.rt || 0) - dt) <= 0) { h.rt = .5; ring(x, y, sk('fid') ? 430 : 280, .9, '#ffd84a'); }
      for (const e of G.ents) if (e.type === 'foe' && !e.fly && sees(e) && dist(h, e) < (sk('fid') ? 435 : 285)) { if (!(e.dance > 0)) Snd.play('yip'); e.dance = longer(8, 11); const dx = x - (e.x + e.w / 2); if (Math.abs(dx) > 46 && e.kind !== 'raven') { e.face = Math.sign(dx); moveFoe(e, Math.sign(dx) * 95 * dt); } }
      G.boss?.fiddle(dt, h);
    } else if (h.act === 'fiddle') h.act = null;
    if (In.bp && cd('bot', .5)) {
      const b = { bot: 1, x: x + h.face * 28 - 13, y: h.y + h.h - 30, w: 26, h: 29, vx: 0, vy: 0, dir: h.face, boot: 1.5, run: 0, face: h.face }; if (hits(b, b.x, b.y).length) b.x = h.x + 2; if (G.bot) puff(...mid(G.bot), 6, '#d9a441'); G.bot = b; h.act = 'cast'; h.actT = .3; Snd.play('build'); puff(...mid(b), 10, ['#d9a441', '#fff', '#7dffe0']);
    }
  } else if (h.id === 'kat') {
    if (In.ap && cd('smash', .32)) { if (G.hot > 0) tooHot(); else smash(h); }
    if (In.bp && cd('kb', .4)) {
      const w = readable(h);
      const up = !w && hoistable(h); if (up) hoist(h, up); else if (w) { G.fury = longer(11, 16); Snd.play('fury'); bubble('kat', WRONG_LINES[w.k], { big: 1 }); h.act = 'smash'; h.actT = .24; ring(x, y, 220, .6, '#ffd23f'); puff(w.x + 24, w.y - 10, 26, ['#ffd23f', '#fff', '#7de6d2'], { k: 'star', g: 0, v: 200 }); w.seen = 1; } else throwSister(h, x, y);
    }
  } else {
    if (In.ap && cd('sight', .6)) {
      h.act = 'cast'; h.actT = .45; Snd.play('sight'); const R = sk('sight') ? 900 : 620, lg = (sk('sight') ? 1.35 : 1) * (sk('dream') ? 1.5 : 1); ring(x, y, R, .8, '#d9ccff'); puff(x, y - 20, 16, ['#fff', '#d9ccff', '#ffd84a'], { g: -60, l: 1.4, k: 'star' });
      for (let r = 0; r < ROWS; r++) for (let c = Math.floor((x - R) / T); c <= (x + R) / T; c++) if (tileAt(c, r) === 'h' && Math.hypot(c * T + 24 - x, r * T + 24 - y) < R) G.hid[c + ',' + r] = longer(8, 11) * lg;
      G.reveal = 6; for (const e of G.ents) if (e.type === 'foe' && e.ghost && dist(h, e) < R) e.seen = longer(12, 20); G.boss?.sight(h);
    }
    if (In.bp && cd('line', .5)) {
      const e = G.ents.filter(e => e.type === 'cloud' && !e.lined).map(e => [Math.hypot(e.x + 48 - x, e.y + 20 - y), e]).sort((a, b) => a[0] - b[0])[0]; h.act = 'cast'; h.actT = .4;
      if (e && e[0] < 300) { e[1].lined = 1; e[1].sq = .4; Snd.play('lining'); puff(e[1].x + 48, e[1].y + 16, 24, ['#fff', '#ffe98a', '#dfe7f3'], { g: 40, k: 'star' }); bubble('kar', pick(['You’re doing GREAT, cloud!', 'It’s okay to be a little gray!', 'Somebody needed a hug!'])); } else if (!(G.cool.hp > 0)) { G.cool.hp = 3; bubble('kar', pick(QUIPS.happy)); }
    }
  }
}
const readable = h => h.id === 'kat' && G.ents.find(e => e.type === 'wrong' && Math.abs(e.x + 24 - h.x - 15) < 104 && Math.abs(e.y + 24 - h.y - 23) < 96) || null;
function bonk(e, f) { e.fly = 1; e.vx = f * rnd(420, 560); e.vy = -rnd(620, 800); e.spin = 0; puff(...mid(e), 14, ['#fff', '#ffd84a']); }
function smash(h) {
  h.act = 'smash'; h.actT = .24; const [x, y] = mid(h), fury = G.fury > 0, rw = sk('ham') ? 112 : 80, R = { x: h.face > 0 ? x - 6 : x + 6 - rw, y: h.y - 30, w: rw, h: h.h + 32 }; let hit = false;
  if (sk('comet')) G.shots.push({ x: x + h.face * 40, y: h.y + 26, vx: h.face * 520, vy: 0, g: 0, r: 20, k: 'comet', t: 0 }); for (const q of G.shots) if (q.k !== 'comet' && over({ x: q.x - 14, y: q.y - 14, w: 28, h: 28 }, R)) { q.dead = 1; hit = true; puff(q.x, q.y, 8, '#fff'); }
  const c0 = Math.floor(R.x / T), c1 = Math.floor((R.x + R.w) / T), r0 = Math.max(0, Math.floor((h.y - 8) / T)), r1 = Math.floor((h.y + h.h - 4) / T);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const q = tileAt(c, r); if (q === 'X' || (q === 'R' && fury)) { flood(c, r, q); hit = true; if (!(G.cool.qp > 0)) { G.cool.qp = 1.5; bubble('kat', bag('wall')); } } else if (q === 'R' && !(G.cool.rw > 0)) { G.cool.rw = 5; hit = true; bubble('kat', 'It won’t budge. I need to get on a ROLL. What needs FIXING around here?'); } }
  { const n = G.ents.find(e => e.type === 'num' && !e.gone && over({ x: e.x + 2, y: e.y - 14, w: 44, h: 62 }, R)); if (n) { hit = true; hitNum(n); } }
  for (const e of G.ents) if (e.type === 'foe' && !e.fly && over(e, R)) {
    if (!sees(e)) continue; hit = true;
    if (e.kind !== 'troll' || e.dance > 0 || fury) { bonk(e, h.face); if (e.kind === 'troll' && Math.random() < .4) bubble('mak', bag('tpoof')); else quip(); }
    else { h.vx = -h.face * 420; h.vy = -260; h.stun = .2; G.inv = Math.max(G.inv, .8); Snd.play('no'); if (!(G.cool.tk > 0)) { G.cool.tk = 4; bubble('kat', pick(QUIPS.tink)); } }
  }
  if (G.bot && over(G.bot, R, 10)) { const b = G.bot; b.kick = h.face; b.vx = h.face * 380; b.vy = -960; b.ground = false; b.stay = 0; b.boot = 0; b.dir = b.face = h.face; hit = true; Snd.play('throw'); bubble('bot', pick(['WHEEEEE.', 'BEEEEEEEP.', 'THIS WAS NOT IN THE MANUAL.'])); }
  if (G.boss?.smash(h, R, fury)) hit = true;
  Snd.play(hit ? 'smash' : 'whiff'); if (hit && !calm) G.shake = .18; puff(x + h.face * 40, y, hit ? 10 : 3, ['#fff', '#ffd84a'], { v: 200 });
}
function flood(c, r, ch) { if (tileAt(c, r) !== ch) return; G.L.g[r][c] = ' '; puff(c * T + 24, r * T + 24, 9, [WORLDS[STAGES[G.stage].world].stone, WORLDS[STAGES[G.stage].world].earth[0], '#fff'], { v: 260, r: 1.7, up: 80 }); flood(c + 1, r, ch); flood(c - 1, r, ch); flood(c, r + 1, ch); flood(c, r - 1, ch); }
function hitNum(n) { // smash the number that belongs in the gap
  const s = n.sum; n.gone = 1; n.dead = 1; if (n.v === s.a) { s.done = 1; for (const e of G.ents) if (e.sum === s && e.type === 'num') { e.dead = 1; puff(e.x + 24, e.y + 24, 8, ['#8a96ac', '#fff']); } for (let r = 0; r < ROWS; r++) if (tileAt(s.col, r) === 'K') { flood(s.col, r, 'K'); break; } Snd.play('gate'); Snd.play('win'); Store.d.solved++; Store.d.apples += 2; Store.save(); puff(n.x + 24, n.y, 30, ['#ffd23f', '#fff', '#7de6d2'], { k: 'star', g: 0, v: 240 }); if (!calm) G.shake = .25; UI.toast(s.q.replace('?', s.a) + '  +2 apples'); if (Math.random() < .6) bubble('mak', pick(['Math! It’s like a hammer for your BRAIN!', 'Checked it twice. We’re good.', 'That’s the one. The door AGREES.'])); }
  else { s.bad = .6; Snd.play('no'); puff(n.x + 24, n.y + 20, 16, ['#8a96ac', '#5d6880', '#fff']); G.ents.push({ type: 'foe', kind: 'draugr', x: n.x + 9, y: n.y - 6, w: 30, h: 46, c: n.c, r: n.r, vy: -420, face: act().x < n.x ? -1 : 1 }); bubble('kat', pick(['There was a GUY in there!', `${n.v}? NOBODY home. Well. SOMEBODY home.`, 'Wrong rock. ANGRY rock.'])); }
}
function throwSister(h, x, y) {
  let id = 'kar'; if (!G.together) { id = ['kar', 'mak'].find(i => { const q = G.hs[i]; return Math.abs(q.x - h.x) < 80 && Math.abs(q.y - h.y) < 60; }); if (!id) { Snd.play('no'); bubble('kat', pick(QUIPS.nothrow)); return; } } else split();
  const s = G.hs[id], rx = s.rx, ry = s.ry; Object.assign(s, { x: h.x, y: h.y, vx: h.face * 430, vy: -980, face: h.face, dir: h.face, ground: false, thrown: true, bounced: false, stun: 0, coy: 0, safe: { ...h.safe } }); s.ox = rx - s.x; s.oy = ry - s.y;
  h.act = 'smash'; h.actT = .3; G.act = id; G.rg = -1; G.inv = Math.max(G.inv, .5); Snd.play('throw'); bubble(id, pick(QUIPS.thrown)); puff(x, y - 20, 10, '#fff', { up: 100 }); UI.who();
}

// ---------- Boltr
function stepBot(dt) {
  const b = G.bot; if (!b) return; b.boot -= dt; b.vy = Math.min(b.vy + GRAV * dt, 900);
  if (b.kick) { b.vx = b.kick * 380; b.spin = (b.spin || 0) + dt * 12; moveX(b, b.vx * dt); moveY(b, b.vy * dt); if (b.ground) { b.kick = 0; b.spin = 0; b.boot = .4; Snd.play('bot'); } }
  else { b.vx = b.boot > 0 || b.stay ? 0 : b.dir * 112; const n = moveX(b, b.vx * dt); if (n) { b.dir *= -1; b.face = b.dir; Snd.play('bot'); } moveY(b, b.vy * dt); if (b.ground) b.run += Math.abs(b.vx) * dt * .16; }
  const c = Math.floor((b.x + 13) / T), r = Math.floor((b.y + 24) / T);
  if (b.y > ROWS * T || '~^'.includes(tileAt(c, r))) { puff(b.x + 13, b.y, 14, ['#d9a441', '#7dffe0'], { up: 200 }); G.bot = null; bubble('teach', pick(QUIPS.botdie)); return; }
  const p = G.ents.find(e => e.type === 'plate' && Math.abs(e.x + 24 - b.x - 13) < 8 && Math.abs(e.y + T - b.y - b.h) < 6); if (p && !b.stay && b.boot <= 0) { b.stay = 1; Snd.play('bot'); }
  if (b.y < -200) b.vy = Math.max(b.vy, 0);
}

// ---------- things that fly at you
function stepShots(dt) {
  const a = act(); G.shots = G.shots.filter(q => {
    q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; const hitWall = solid(Math.floor(q.x / T), Math.floor(q.y / T));
    if (q.k === 'comet') { if (Math.random() < .8) puff(q.x, q.y, 1, ['#ffd23f', '#ff7a3c'], { v: 60, g: 0, k: 'star' }); for (const e of G.ents) if (e.type === 'foe' && !e.fly && e.kind !== 'troll' && sees(e) && over(e, { x: q.x - 18, y: q.y - 26, w: 36, h: 46 })) bonk(e, Math.sign(q.vx)); return !hitWall && q.t < .62; }
    if (q.dead || hitWall || q.y > ROWS * T) { puff(q.x, q.y, 8, ['#fff', '#dff6fb'], { v: 110 }); return false; }
    if (Math.hypot(a.x + 15 - q.x, a.y + 23 - q.y) < q.r + 17) { hurt(Math.sign(q.vx) || 1); puff(q.x, q.y, 10, ['#fff', '#dff6fb']); return false; } return q.t < 5;
  });
}
function stepRaven(e, a, dt) {
  e.dance = (e.dance || 0) - dt; e.hx ??= e.x; e.hy ??= e.y; e.ph = (e.ph ?? e.c) + (e.dance > 0 ? 0 : dt); const nx = e.hx + Math.sin(e.ph * 1.25) * 120, ny = e.hy + Math.sin(e.ph * 2.6) * 30; if (Math.abs(nx - e.x) > .2) e.face = Math.sign(nx - e.x); e.x = nx; e.y = ny; e.run = (e.run || 0) + dt * 10;
  if (!(e.dance > 0) && over(a, e, -4)) { if (a.vy > 100 && a.y + a.h < e.y + e.h * .7) { a.vy = -600; a.bounced = true; Snd.play('boing'); bonk(e, e.face); } else hurt(a.x + 15 < e.x + e.w / 2 ? -1 : 1); }
}
// ---------- everything else in the level
function moveFoe(e, dx) { const f = Math.sign(dx), x = f > 0 ? e.x + e.w + dx : e.x + dx, r = Math.floor((e.y + e.h + 6) / T); if (e.ground && !solid(Math.floor(x / T), r, e)) return true; return !!moveX(e, dx); }
function stepEnt(e, dt) {
  const a = act();
  if (e.type === 'foe' && e.kind === 'raven' && !e.fly) return stepRaven(e, a, dt);
  if (e.type === 'foe') {
    if (e.fly) { e.vy += GRAV * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.spin += dt * 11; if (e.y > ROWS * T + 100) e.dead = 1; return; }
    e.face ||= -1; e.vy = Math.min((e.vy || 0) + GRAV * dt, 900); e.dance = (e.dance || 0) - dt; e.dizzy = (e.dizzy || 0) - dt; e.hot = (e.hot || 0) - dt; e.seen = (e.seen || 0) - dt; moveY(e, e.vy * dt); if (e.dance > 0) e.dizzy = e.hot = 0;
    if (e.dizzy > 0) return; if (e.hot > 0) { const f = e.x > a.x ? 1 : -1; e.face = f; moveFoe(e, f * 190 * dt); e.run = (e.run || 0) + dt * 22; if (Math.random() < .5) puff(e.x + e.w / 2, e.y - 4, 1, ['#b9c4d4', '#ff7a3c', '#ffd23f'], { v: 40, up: 90, g: -60 }); return; }
    if (!(e.dance > 0)) { const v = e.kind === 'troll' ? 42 : e.fast ? 78 : e.throws ? 0 : 55, dx = a.x + 15 - e.x - e.w / 2, close = Math.abs(a.y + a.h - e.y - e.h) < 60; if (e.fast && close && Math.abs(dx) < 340 && !(G.inv > 0)) { e.face = Math.sign(dx) || 1; e.home = e.x; e.run += dt * 9; moveFoe(e, e.face * (G.easy ? 72 : 105) * dt); } if (e.throws) { e.face = Math.sign(dx) || 1; e.th = (e.th ?? 1.4) - dt; if (Math.abs(dx) > 440 || !sees(e)) e.th = Math.max(e.th, .8); else if (e.th <= 0) { e.th = longer(2.1, 3); const q = .95; G.shots.push({ x: e.x + 15 + e.face * 12, y: e.y - 6, vx: dx / q, vy: (a.y + 14 - e.y) / q - 450 * q, g: 900, r: 11, k: 'ball', t: 0 }); Snd.play('whiff'); } } else if (moveFoe(e, e.face * v * dt)) e.face *= -1; e.run = (e.run || 0) + dt * 7; e.home ??= e.x; if (Math.abs(e.x - e.home) > 170) e.face = Math.sign(e.home - e.x); }
    else if (Math.random() < dt * 3) G.parts.push({ x: e.x + e.w / 2, y: e.y, vx: rnd(-30, 30), vy: -70, g: 0, l: .9, L: .9, r: 7, c: '#ffd84a', k: 'note' });
    if (over(a, e, -6) && !(e.dance > 0)) { if (a.vy > 120 && a.y + a.h < e.y + e.h * .5) { a.vy = -560; a.bounced = true; Snd.play('boing'); if (e.kind === 'draugr' && sees(e)) { e.dizzy = 2.6; puff(e.x + 15, e.y, 8, ['#ffd23f', '#fff'], { k: 'star', g: 0 }); } } else hurt(a.x + 15 < e.x + e.w / 2 ? -1 : 1); }
  } else if (e.type === 'icicle') {
    e.t = (e.t || 0) - dt; const bx = e.x + 24; if (e.st === 1) { if (e.t <= 0) { e.st = 2; e.vy = 0; Snd.play('whiff'); } } else if (e.st === 2) { e.vy += 1500 * dt; e.fy = (e.fy || 0) + e.vy * dt; const y = e.y + e.fy; if (over(a, { x: bx - 9, y: y + 4, w: 18, h: 40 })) { hurt(a.x + 15 < bx ? -1 : 1); e.brk = 1; } if (e.brk || solid(Math.floor(bx / T), Math.floor((y + 44) / T)) || y > ROWS * T) { puff(bx, y + 34, 12, ['#dff6fb', '#8fdcf5', '#fff'], { v: 190, up: 60 }); Snd.play('crack'); e.st = 3; e.t = 3.4; e.brk = 0; } } else if (e.st === 3) { if (e.t <= 0) { e.st = 0; e.fy = 0; e.grow = 0; } } else { e.grow = Math.min(1, (e.grow ?? 1) + dt * 2); if (Math.abs(a.x + 15 - bx - a.vx * .22) < 44 && a.y > e.y - 20 && e.grow >= 1) { e.st = 1; e.t = longer(.3, .45); Snd.play('page'); } }
  } else if (e.type === 'pup') { // on bath day, the dogs are always one yard ahead of you
    const d = e.x - a.x; if (!e.go && d < (e.d || 250)) { e.go = 1; Snd.play('yip'); if (e.t) bubble(...e.t); } if (e.go) { e.x += (e.go === 1 ? 430 : 0) * dt; e.run = (e.run || 0) + dt * 17; if (Math.random() < .5) puff(e.x, e.y + 44, 1, ['#fff', '#8fdcf5'], { up: 80, v: 60 }); if (e.x > cam.x + V.w + 200) e.dead = 1; }
  } else if (e.type === 'rune') {
    if (!e.got && (over(a, { x: e.x + 2, y: e.y, w: 44, h: 46 }, 4) || (G.together && IDS.some(i => over({ ...G.hs[i], x: G.hs[i].rx, y: G.hs[i].ry }, { x: e.x + 4, y: e.y, w: 40, h: 46 }))))) { e.got = 1; e.dead = 1; Store.rune(STAGES[G.stage].id + 'u' + e.n); Snd.play('win'); puff(e.x + 24, e.y + 24, 40, ['#c9b8ff', '#ffd23f', '#fff'], { k: 'star', g: 0, v: 260 }); ring(e.x + 24, e.y + 24, 260, .7, '#c9b8ff'); UI.toast('A power rune! ' + (Store.d.runes.length % 3 || 3) + '/3'); UI.stats(); }
  } else if (e.type === 'crate') { e.vy = Math.min((e.vy || 0) + GRAV * dt, 900); moveY(e, e.vy * dt); if (e.y > ROWS * T) { e.x = e.c * T + 1; e.y = e.r * T; e.vy = 0; } }
  else if (e.type === 'cloud') e.sq = Math.max(0, (e.sq || 0) - dt);
  else if (e.type === 'apple') { if (G.got.has('a' + e.n)) e.dead = 1; else if (over(a, { x: e.x + 8, y: e.y + 6, w: 32, h: 36 }, 4) || (G.together && IDS.some(i => over({ ...G.hs[i], x: G.hs[i].rx, y: G.hs[i].ry }, { x: e.x + 8, y: e.y + 6, w: 32, h: 36 })))) { e.dead = 1; G.got.add('a' + e.n); Snd.play('apple'); puff(e.x + 24, e.y + 24, 7, ['#ffd84a', '#fff'], { k: 'star', g: 0 }); UI.stats(); } }
  else if (e.type === 'sock') { if ((G.act === 'kar' || G.reveal > 0) && Math.abs(a.x - e.x) < 520) e.spot = 1; e.vis = e.spot; /* once Kára points it out, everyone sees it */ const box = { x: e.x + 2, y: e.y, w: 44, h: 46 }; if (over(a, box, 4) && e.vis) { e.dead = 1; G.newSocks.add(STAGES[G.stage].id + e.n); Snd.play('sock'); puff(e.x + 24, e.y + 24, 20, ['#ff5f8a', '#fff', '#ffd84a'], { k: 'star', g: 60 }); bubble('kar', pick(['A SOCK! It’s all alone, just like the other one!', 'Found you, little sock!', 'Someone’s foot has been so cold.'])); Store.sock(STAGES[G.stage].id + e.n); UI.stats(); } }
  else if (e.type === 'lever') { if (!G.levers[e.ch] && [a, G.bot].some(b => b && over(b, entBox(e, 34, 44)))) { G.levers[e.ch] = true; Snd.play('lever'); Snd.play('gate'); puff(e.x + 24, e.y + 20, 12, '#ffd84a'); if (!calm) G.shake = .2; } }
  else if (e.type === 'gong') { e.sw = Math.max(0, (e.sw || 0) - dt); if (over(a, entBox(e, 56, 80))) { const first = !e.rung; if (first) { e.rung = true; e.sw = 2.4; Snd.play('gong'); ring(e.x + 24, e.y + 10, 260, 1, '#ffd84a'); if (first) { G.cp = { x: e.x + 9, y: e.y + 2, n: e.n, levers: { ...G.levers }, light: G.light, paid: [...(G.paid || [])] }; saveMid(G.cp); G.hearts = maxHearts(); UI.stats(); UI.toast('Saved!'); }  } } }
  else if (e.type === 'can') { if (G.got.has('k' + e.n)) e.dead = 1; else if (over(a, { x: e.x + 8, y: e.y + 6, w: 32, h: 40 }, 4)) { e.dead = 1; G.got.add('k' + e.n); addCans(2); puff(e.x + 24, e.y + 24, 8, ['#e0402a', '#fff'], { g: 0 }); UI.toast('+2 Cokes'); } }
  else if (e.type === 'paw') pawSpot(e, a, dt);
  else if (e.type === 'exit') { if (Math.abs(a.x + 15 - e.x - 24) < 26 && Math.abs(a.y - e.y) < 60 && a.ground && !G.over) { G.over = true; if (!G.together) gather(true); Snd.play('win'); puff(e.x + 24, e.y, 40, ['#ffd84a', '#fff', '#ff5f8a', '#8ff0e0'], { up: 200, v: 240, k: 'star' }); setTimeout(() => UI.win(), 900); } }
}

// ---------- the treasures: the thing each sister loves most (and the thing the sun would like to have)
const hasDog = k => Store.d.ch[k] || Store.d.run > 1;
function addCans(n) { Store.d.cans = clamp(Store.d.cans + n, 0, 24); Store.save(); Snd.play('fizz'); UI.who(); }
function heatStep(dt) { if (G.hot > 0) { if ((G.hot -= dt) <= 0) { G.heat = 0; UI.who(); bubble('kat', 'Okay. I can feel my tongue again.'); } } else G.heat = Math.max(0, G.heat - dt / 7); if (Store.d.cans < 1 && Store.d.lost !== 'mak' && (G.fizz = (G.fizz || 0) + dt) > 18) { G.fizz = 0; addCans(1); bubble('mak', 'There’s always one more behind the milk.'); } }
function tooHot() { if (G.cool.th > 0) return; G.cool.th = 2.5; Snd.play('no'); bubble('kat', pick(['HAAAH! TOO SPICY! Makhild! COKE! NOW!', 'I can see through TIME. Get me a DRINK.'])); }
function gone(id) { if ((G.cool.go || 0) > 0) return; G.cool.go = 3; Snd.play('no'); bubble(id, { mak: 'I opened the fridge. There’s one salad.', kat: 'I gave them to the sun. It’d better be HAPPY.', kar: '*click* …Nothing. But look how bright it is outside!' }[id]); }
function toggleLight() { G.light = !G.light; Snd.play('switch'); if (G.mode === 'plat') { const walled = IDS.some(id => { const h = G.hs[id], r0 = Math.floor(h.ry / T), c0 = Math.floor((h.rx + 15) / T); for (let r = r0; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) if (tileAt(c, r) === (G.light ? '8' : '9')) return true; return false; }); if (walled) { G.cool.lt = 6; setTimeout(() => G.mode === 'plat' && brickJoke(G.light ? '8' : '9'), 350); } } if (!calm && G.mode === 'plat' && G.L.g.some(r => r.includes('8') || r.includes('9'))) G.shake = .08; UI.who(); }
// a Coke for Katla puts the fire out, wherever they are
function shareCoke(d) { if (G.hot > 0 && d < 190) { G.hot = 0; G.heat = 0; bubble('kat', pick(['AAAH. Thank you. You’re my favorite sister. Today.', 'Glug glug glug. …BUUURP. I’m back.'])); UI.who(); return true; } return false; }
function treasure(h) {
  const id = h.id, [x, y] = mid(h); if (Store.d.lost === id) return gone(id); if (G.cool.tr > 0) return; G.cool.tr = .45;
  if (id === 'mak') {
    if (Store.d.cans < 1) { Snd.play('no'); return bubble('mak', 'The fridge is EMPTY. I need a minute. This is an emergency.'); }
    Store.d.cans--; G.fizz = 0; Snd.play('fizz'); UI.who(); if (shareCoke(dist(h, G.hs.kat))) return; h.dash = sk('fizz') ? .5 : .34; h.stun = 0; puff(x - h.face * 14, y + 8, 14, ['#8f5230', '#fff', '#fff3dc'], { v: 220 }); if (Math.random() < .25) bubble('mak', pick(['Shaken. Not stirred. VERY shaken.', 'Science!', 'FWOOOSH!']));
  } else if (id === 'kat') {
    if (G.hot > 0) return tooHot(); h.act = 'fire'; h.actT = .42; G.heat++; Snd.play('fire'); for (let i = 0; i < 26; i++) G.parts.push({ x: x + h.face * 16, y: y - 12, vx: h.face * rnd(160, 470), vy: rnd(-90, 90), g: -60, l: rnd(.2, .5), L: .5, r: rnd(5, 11), c: pick(['#ffd23f', '#ff7a3c', '#e0402a']) });
    const c0 = Math.floor(x / T), r0 = Math.floor((h.y - 10) / T), r1 = Math.floor((h.y + h.h - 4) / T); let hit = 0; for (let i = 0; i <= 3; i++) for (let r = r0; r <= r1; r++) if (!hit && tileAt(c0 + h.face * i, r) === 'Z') { nibble(c0 + h.face * i, r); hit = 1; }
    const R = { x: h.face > 0 ? x : x - 170, y: h.y - 24, w: 170, h: 76 }; for (const e of G.ents) if (e.type === 'foe' && !e.fly && sees(e) && over(e, R)) { hit = 1; if (e.kind === 'raven') bonk(e, h.face); else if (e.kind === 'troll') { if (!(G.cool.ts > 0)) { G.cool.ts = 5; bubble('kat', 'He LIKED it. Trolls eat gravel. That was a snack.'); } } else { e.hot = 3.2; e.dizzy = 0; if (!(G.cool.hs > 0)) { G.cool.hs = 4; bubble('kat', pick(['He needs MILK.', 'Look at him GO.', 'Mild. That was MILD.', 'Run it off, buddy!'])); } } }
    if (G.boss?.fire?.(h, R)) hit = 1; if (G.heat > 2.4) { G.hot = 11; UI.who(); setTimeout(() => bubble('kat', 'TOO MANY. TOO MANY TAKIS. MAKHILD! COOOOKE!'), 250); } else if (hit && Math.random() < .4) bubble('kat', pick(['Flavor: LAVA.', 'Breath mint? NEVER.', 'Crunchy AND destructive.']));
  } else { h.act = 'cast'; h.actT = .3; toggleLight(); ring(x, y - 10, G.light ? 420 : 200, .5, '#fff0a0'); if (!(G.cool.lt > 0)) { G.cool.lt = 9; bubble('kar', pick(G.light ? ['*click* There it is!', '*click* Hello, light!'] : ['*click* Good night, light.', '*click* It’s resting.'])); } }
}
const iceBlock = (c, r, s = new Set()) => { const k = c + ',' + r; if (tileAt(c, r) !== 'Z' || s.has(k)) return s; s.add(k); iceBlock(c + 1, r, s); iceBlock(c - 1, r, s); iceBlock(c, r + 1, s); iceBlock(c, r - 1, s); return s; };
function nibble(c, r) { // big blocks take more Takis than one mouth can stand
  const s = [...iceBlock(c, r)], k = s.sort()[0], q = G.ice[k] ||= { of: s.length < 5 ? 3 : s.length < 14 ? 4 : 5, n: 0, s }; q.n++; q.t = 0; Snd.play('crack'); for (const z of s) { const [x, y] = z.split(',').map(Number); if (Math.random() < .7) puff(x * T + 24, y * T + 24, 3, ['#8fdcf5', '#dff6fb', '#3fa9f0'], { v: 90, g: 700 }); }
  if (q.n >= q.of) { melt(c, r); delete G.ice[k]; Snd.play('smash'); }
}
const iceWear = (c, r) => { const z = c + ',' + r; for (const k in G.ice) if (G.ice[k].s.includes(z)) return G.ice[k].n / G.ice[k].of; return 0; };
function stepIce(dt) { for (const k in G.ice) { const q = G.ice[k]; if ((q.t += dt) > 13) { q.t = 7; if (--q.n <= 0) delete G.ice[k]; } } } // it freezes over again if you wander off
function melt(c, r) { if (tileAt(c, r) !== 'Z') return; G.L.g[r][c] = ' '; puff(c * T + 24, r * T + 24, 8, ['#dff6fb', '#8fdcf5', '#fff'], { v: 150, up: 60 }); melt(c + 1, r); melt(c - 1, r); melt(c, r + 1); melt(c, r - 1); }
// paw prints: a rescued dog can help here, if his favorite sister asks
const PAWS = { rubble: 'kat', solo: 'mak', jupiter: 'kar' };
function pawSpot(e, a) {
  if (e.used || !over(a, entBox(e, 60, 60)) || !a.ground) return; const nm = DOGS[e.dog].name, who = PAWS[e.dog];
  if (!hasDog(e.dog)) { if (!e.said) { e.said = 1; bubble('kar', pick([`Those are ${nm}’s paw prints! I bet he could help here. If he were here. And smaller.`, `${nm} would know what to do. We need to get him back!`])); } return; }
  if (G.act !== who) { if (!(G.cool.pw > 0)) { G.cool.pw = 5; bubble(G.act, `${nm} is right here, but he wants ${HERO[who].name} to ask.`); } return; }
  e.used = 1; Snd.play('yip'); Store.d.helped = (Store.d.helped || 0) + 1; const x = e.x + 24; G.helper = { k: e.dog, x: (a.face > 0 ? Math.min(cam.x - 70, x - 420) : Math.max(cam.x + V.w + 70, x + 420)), y: e.y + T, t: 0, f: a.face, go: e, at: x - a.face * 50 }; Snd.play('bark');
  bubble(who, { rubble: 'RUBBLE! Here, boy!', solo: 'SOLO! Come on, big guy!', jupiter: 'JUPITER! Small king! Over here!' }[e.dog]);
}
function helpNow(e, x) { const a = { face: G.helper.f };
  if (e.dog === 'rubble') { bubble('kat', 'Rubble! DIG! Good boy! WRONG WAY. Good boy!'); let b = null; for (let r = 0; r < ROWS; r++) for (let c = Math.max(0, e.c - 14); c < e.c + 14; c++) if (tileAt(c, r) === 'O' && (!b || Math.abs(c - e.c) < b[2])) b = [c, r, Math.abs(c - e.c)]; if (b) { G.helper.to = b[0] * T + 24; G.helper.dig = b; } }
  else if (e.dog === 'solo') { bubble('mak', 'Solo! Bridge! Yes, like we practiced!'); G.helper.to = e.x + a.face * 420; G.levers.solo = true; Snd.play('gate'); }
  else { bubble('kar', 'Jupiter! Sniff! What do you smell? Is it a secret? It’s a SECRET!'); for (let r = 0; r < ROWS; r++) for (let c = Math.max(0, e.c - 16); c < e.c + 18; c++) if (tileAt(c, r) === 'h') G.hid[c + ',' + r] = 1e9; for (const q of G.ents) if (Math.abs(q.x - e.x) < 900) { if (q.type === 'sock') q.spot = 1; if (q.type === 'foe' && q.ghost) q.seen = 1e9; } ring(x, e.y, 620, .9, '#ffd23f'); Snd.play('sight'); }
}
function stepHelper(dt) {
  const q = G.helper; if (!q) return; const run = (to, v) => { const d = to - q.x; if (Math.abs(d) > 8) { q.x += clamp(d, -v * dt, v * dt); q.f = Math.sign(d); q.mv = 1; return false; } q.mv = 0; return true; };
  if (q.go) { if (run(q.at, 640)) { const e = q.go; q.go = null; q.t = 0; helpNow(e, e.x + 24); } return; }
  q.t += dt; if (q.dig) { if (q.to == null || run(q.to, 330)) { q.dg = (q.dg || 0) + dt; q.mv = 1; if (Math.random() < .5) puff(q.x, q.y - 6, 2, ['#8f5230', '#b5764a'], { up: 160 }); if (q.dg > .8) { flood(q.dig[0], q.dig[1], 'O'); Snd.play('smash'); q.dig = null; q.t = 1; } } return; }
  if (q.to != null) run(q.to, 330); if (q.t > 4.5) { puff(q.x, q.y - 20, 12, ['#fff', '#ffd23f'], { k: 'star', g: 0 }); G.helper = null; }
}
