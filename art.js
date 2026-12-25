// Wagnarok — all drawing lives here: heroes, wolves, monsters, worlds, portraits.
const TAU = Math.PI * 2, T = 48, ROWS = 13;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const HERO = {
  mak: { name: 'Makhild', full: 'Makhild Wagner', color: '#14a89c', dark: '#0b6d70', speed: 235, jump: 690, a: 'Fiddle', b: 'Build robot' },
  kat: { name: 'Katla', full: 'Katla Wagner', color: '#e0402a', dark: '#a72a1d', speed: 262, jump: 815, a: 'Smash', b: 'Throw a sister' },
  kar: { name: 'Kára', full: 'Kára Wagner', color: '#8a6cf0', dark: '#5638b8', speed: 235, jump: 690, a: 'Dreamsight', b: 'Silver lining' },
};
const IDS = ['mak', 'kat', 'kar'];

function mix(hex, to, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = p(hex), b = p(to);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
const dk = (h, k = .25) => mix(h, '#1c0f2e', k), lt = (h, k = .3) => mix(h, '#ffffff', k);
function el(c, x, y, rx, ry = rx, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function poly(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); }
function line(c, pts, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
function limb(c, x1, y1, cx, cy, x2, y2, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); }

// ---------- the three sisters, from the family's own pixel art. Origin: between the feet.
function drawHero(c, id, o = {}) {
  const f = o.face || 1, t = o.t || 0, w = wk(o.run), v = o.view || 's', step = o.moving && !o.air ? ['1', '0', '2', '0'][w] : '0', k = `${id}_${v}${o.air && v === 's' ? 'j' : step}`, p = PX;
  c.save(); const lift = o.moving && !o.air && w % 2 && v !== 's' ? -p : 0;
  if (o.act === 'fiddle' && !o.moving && Math.sin(t * 9) > 0) c.translate(0, -p);
  if (o.fury > 0 && !o.still) for (let i = 0; i < 6; i++) { const q = (t * .9 + i / 6) % 1, x = snap(Math.sin(i * 9 + t * 2) * 24), y = snap(-14 - q * 74), r = q < .7 ? p : p * .67; c.fillStyle = i % 3 ? '#ffd23f' : '#ffffff'; c.fillRect(x - r * 1.5, y - r / 2, r * 3, r); c.fillRect(x - r / 2, y - r * 1.5, r, r * 3); } // on a roll: gold sparkles
  if (o.hot && !o.still) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1, r = snap(4 + q * 6); c.fillStyle = q < .5 ? '#ffffff' : '#e6edf5'; c.fillRect(snap(s * (18 + q * 20)) - r / 2, snap(-62 - q * 14) - r / 2, r, r); } // too many Takis: steam out of both ears
  const hammer = id === 'kat' && (Store.d.hammer || o.hammer) && !o.bare, swing = o.act === 'smash'; if (hammer && !swing && v !== 'b') spr(c, 'hammer', (v === 's' ? -9 * f : 11) * p, lift - 21 * p, 1);
  man(c, k, 0, lift, f); if (hammer && !swing && v === 'b') spr(c, 'hammer', 2 * p, lift - 19 * p, 1);
  c.scale(f, 1); const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x * p, y * p, w * p, h * p); };
  if (id === 'mak' && o.act === 'fiddle') { const b = Math.round(Math.sin(t * 15) * 4); R(2, -31, 12, 9, '#0c0812'); R(3, -30, 10, 7, '#b5502a'); R(4, -29, 4, 2, '#e08a4a'); R(7, -28, 2, 3, '#0c0812'); R(14, -28, 9, 3, '#0c0812'); R(14, -27, 8, 1, '#8f5230'); R(21, -30, 3, 6, '#0c0812'); for (let i = 0; i < 16; i++) R(2 + i * .7 + b * .5, -36 + i, 1, 1, i % 5 ? '#fff3dc' : '#0c0812'); R(20, -25, 4, 4, '#f3bd92'); }
  if (id === 'kat' && swing) { R(5, -31, 8, 6, '#0c0812'); R(5, -30, 8, 4, '#f3bd92'); if (hammer) { c.save(); c.translate(10 * p, -27 * p); c.rotate(Math.PI / 2); spr(c, 'hammer', 0, 5 * p, 1); c.restore(); } else { R(13, -32, 6, 7, '#0c0812'); R(13, -31, 5, 5, '#f3bd92'); } }
  if (id === 'kat' && o.act === 'hoist') { R(6, -30, 12, 5, '#0c0812'); R(6, -29, 11, 3, '#f3bd92'); R(16, -30, 4, 5, '#f3bd92'); }
  if (id === 'kar' && o.act === 'cast') { R(7, -44, 5, 18, '#0c0812'); R(8, -43, 3, 16, '#f3bd92'); c.fillStyle = '#fff0a0'; star(c, 14, -76, 11 + (Math.sin(t * 20) > 0 ? 4 : 0)); }
  c.restore();
}
function star(c, x, y, r, n = 4, k = .32) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }

// ---------- the wolves, drawn from the real dogs. Origin: ground under the belly, facing right.
const DOGS = {
  rubble: { name: 'Rubble', base: '#fff3dc', patch: '#d9a066', dark: '#8f5230', shade: '#cdb48a', eye: '#ff7a3c', collar: '#ffd23f', leg: 26, r: [50, 31], tag: [6, 16], hh: [68, 48], size: .62 },
  solo: { name: 'Solo', base: '#ffffff', patch: '#e6edf5', dark: '#b9c4d4', shade: '#b9c4d4', eye: '#3fa9f0', collar: '#e0402a', leg: 56, r: [44, 22], tag: [22, 18], hh: [90, 60], size: .95 },
  jupiter: { name: 'Jupiter', base: '#ffffff', patch: '#a72a1d', dark: '#6b3a20', shade: '#cdb48a', eye: '#ffd23f', collar: '#3fa9f0', leg: 32, r: [44, 25], tag: [27, 20], hh: [74, 50], size: .5 },
};
const NECK = { rubble: { w: [.74, .5], bark: [.72, .52], lie: [.53, .86] }, solo: { w: [.76, .5], bark: [.72, .52], lie: [.66, .72] }, jupiter: { w: [.7, .56], bark: [.69, .58], lie: [.7, .82] } };
const BIGS = { rubble: 1.5, solo: 1.15, jupiter: 2.35 };
function drawDog(c, kind, o = {}) { // giants (s over 1) use the detailed frames; dogs at home use the small ones
  const s = o.s || 1, big = s > 1.02, t = o.t || 0, lie = (o.lie || 0) > .5, w = o.moving ? wk(o.run) : 0;
  let n = lie ? 'lie' : o.moving ? (!big && o.fast ? 'r' : 'w') + w : (o.mouth || 0) > .3 ? 'bark' : o.sit && !big ? 'sit' : 'w1'; if (big && n === 'sit') n = 'w1';
  const k = (big ? 'D_' : 'd_') + kind + '_' + n, q = SPR[k], z = big ? PX * s / BIGS[kind] : PX * (o.z || 1); let f = o.face || 1; if (lie && kind !== 'rubble') f = -f;
  const bob = !o.moving && !lie && Math.floor(t * 2.4) % 2 ? PX : 0; c.save(); if (bob) c.translate(0, bob * .5);
  if (o.happy && !lie && !o.moving) c.translate(0, Math.floor(t * 8) % 2 ? -PX * 1.5 : 0); spr(c, k, 0, 0, f, undefined, undefined, z);
  if (big && !o.free) { const [nx, ny] = NECK[kind][lie ? 'lie' : n === 'bark' ? 'bark' : 'w'], X = (nx - .5) * q[2] * z * (o.face || 1), Y = (ny - 1) * q[3] * z, u = 9 * s; for (const [a, b, h, col] of [[-1.5, 1, 1.5, '#3fa9f0'], [-.7, .4, 1.9, '#8fdcf5'], [0, 0, 2.3, '#dff6fb'], [.7, .4, 1.9, '#8fdcf5'], [1.4, 1, 1.4, '#3fa9f0']]) { c.fillStyle = '#1c2a52'; poly(c, [[X + (a - .62) * u, Y + b * u * .4], [X + a * u * 1.1, Y - h * u * .62], [X + (a + .62) * u, Y + b * u * .4], [X + a * u, Y + h * u * .72]]); c.fillStyle = col; poly(c, [[X + (a - .45) * u, Y + b * u * .4], [X + a * u * 1.1, Y - h * u * .48], [X + (a + .45) * u, Y + b * u * .4], [X + a * u, Y + h * u * .55]]); } }
  c.restore();
}

// ---------- monsters and machines
function draugrArt(c, o) {
  const t = o.t, s = Math.sin(o.run || 0), d = o.dance > 0, b = d ? -Math.abs(Math.sin(t * 9)) * 8 : 0, tilt = d ? Math.sin(t * 9) * .16 : 0;
  c.save(); c.translate(0, b); c.scale(o.face, 1); c.rotate(tilt); c.globalAlpha *= o.alpha ?? 1;
  const body = o.ghost ? '#bfe9ff' : o.theme === 'nifl' ? '#7fc4b4' : o.theme === 'musp' ? '#c9785a' : '#8fb7a0';
  if (o.ghost) { c.fillStyle = body; c.beginPath(); c.moveTo(-17, -4); c.bezierCurveTo(-20, -58, 20, -58, 17, -4); for (let i = 0; i < 4; i++) c.quadraticCurveTo(13 - i * 8.5, 5 * (i % 2 ? -1 : 1) + Math.sin(t * 6) * 2, 8.5 - i * 8.5, -3); c.fill(); }
  else {
    for (const k of [-1, 1]) { limb(c, k * 6, -14, k * 6, -8, k * 6 + s * k * 6, -4, 7, dk(body, .35)); c.fillStyle = '#4b3a55'; rr(c, k * 6 + s * k * 6 - 5, -7, 13, 7, 3); }
    c.fillStyle = '#6a5876'; c.beginPath(); c.moveTo(-13, -32); c.lineTo(13, -32); c.lineTo(16, -10); c.lineTo(9, -13); c.lineTo(4, -8); c.lineTo(-3, -13); c.lineTo(-9, -8); c.lineTo(-16, -11); c.closePath(); c.fill();
    limb(c, 8, -28, 18, d ? -44 : -30, 24, d ? -52 : -27, 6, body); limb(c, -8, -28, d ? -20 : 8, d ? -44 : -24, d ? -24 : 21, d ? -50 : -21, 6, dk(body, .15));
    c.fillStyle = body; el(c, 0, -42, 16, 14.5); c.fillStyle = lt(body, .35); el(c, 5, -47, 7, 4, .4);
  }
  c.fillStyle = '#fff'; el(c, 2, -42, 4.6, 5); el(c, 12, -42, 4, 4.6); c.fillStyle = '#23142e'; const ey = d ? Math.sin(t * 9) * 2 : 0; el(c, 3 + ey, -41.5, 2, 2.4); el(c, 12.6 + ey, -41.5, 1.8, 2.2);
  c.fillStyle = '#4a2036'; if (d) { c.beginPath(); c.arc(7, -34.5, 4, 0, Math.PI); c.fill(); } else { rr(c, 2, -34, 10, 3, 1); c.fillStyle = '#fff'; c.fillRect(4, -34, 2.4, 2.4); }
  if (!o.ghost) { c.fillStyle = '#8b7a5a'; c.beginPath(); c.arc(0, -46, 15.5, Math.PI, 0); c.fill(); c.fillStyle = '#6b5a40'; c.fillRect(-17, -48, 34, 4); }
  c.restore();
}
function trollArt(c, o) {
  const t = o.t, s = Math.sin(o.run || 0), d = o.dance > 0, b = d ? -Math.abs(Math.sin(t * 7)) * 10 : 0;
  c.save(); c.translate(0, b); c.scale(o.face, 1); if (d) c.rotate(Math.sin(t * 7) * .11); c.globalAlpha *= o.alpha ?? 1;
  const g = o.ghost ? '#9adcf5' : o.theme === 'musp' ? '#b5523a' : o.theme === 'nifl' ? '#5e9fc4' : '#7d9a58', gd = dk(g, .28);
  for (const k of [-1, 1]) { limb(c, k * 13, -24, k * 15, -12, k * 13 + s * k * 7, -7, 17, gd); c.fillStyle = gd; rr(c, k * 13 + s * k * 7 - 11, -11, 25, 11, 6); }
  limb(c, -24, -56, -42, d ? -70 : -44, -38, d ? -90 : -22, 14, gd);
  c.fillStyle = g; c.beginPath(); c.moveTo(-28, -20); c.bezierCurveTo(-42, -66, -22, -78, 0, -78); c.bezierCurveTo(24, -78, 42, -62, 30, -20); c.quadraticCurveTo(0, -8, -28, -20); c.fill();
  c.fillStyle = lt(g, .25); el(c, 8, -36, 18, 17); c.fillStyle = '#6a4630'; c.beginPath(); c.moveTo(-29, -26); c.quadraticCurveTo(0, -14, 31, -26); c.lineTo(28, -12); c.lineTo(16, -17); c.lineTo(6, -9); c.lineTo(-6, -16); c.lineTo(-18, -9); c.lineTo(-28, -14); c.fill();
  limb(c, 24, -56, 42, d ? -72 : -46, 40, d ? -94 : -24, 15, g); c.fillStyle = lt(g, .12); el(c, 40, d ? -96 : -22, 10, 9);
  c.fillStyle = g; el(c, 10, -74, 25, 20); c.fillStyle = gd; c.beginPath(); c.moveTo(-12, -80); c.quadraticCurveTo(-34, -92, -36, -78); c.quadraticCurveTo(-26, -70, -13, -70); c.fill();
  c.fillStyle = '#fff'; el(c, 10, -80, 5.6, 6); el(c, 25, -80, 5, 5.6); c.fillStyle = '#23142e'; el(c, 12 + (d ? Math.sin(t * 7) * 2 : 0), -79, 2.6, 3); el(c, 26 + (d ? Math.sin(t * 7) * 2 : 0), -79, 2.4, 2.8);
  if (!d) line(c, [[3, -90], [17, -86], [32, -90]], 5, gd);
  c.fillStyle = lt(g, .3); el(c, 21, -71, 9, 7); c.fillStyle = '#4a2036'; if (d) { c.beginPath(); c.arc(17, -64, 8, 0, Math.PI); c.fill(); } else rr(c, 6, -63, 24, 5, 2); c.fillStyle = '#fff5d8'; poly(c, [[9, -58], [12, -68], [15, -58]]); poly(c, [[23, -58], [26, -67], [29, -58]]);
  c.fillStyle = '#4a3a2a'; for (let i = 0; i < 5; i++) poly(c, [[-6 + i * 7, -91], [-4 + i * 7 + Math.sin(t * 3 + i) * 2, -103 + Math.abs(i - 2) * 2], [1 + i * 7, -91]]);
  c.restore();
}
function botArt(c, o) {
  const t = o.t, r = o.run || 0; c.save(); c.scale(o.face, 1); if (o.spin) { c.translate(0, -16); c.rotate(o.spin); c.translate(0, 16); }
  c.fillStyle = '#3d4654'; for (const x of [-8, 8]) { el(c, x, -5, 6, 5.5); } c.fillStyle = '#7f8ea3'; for (const x of [-8, 8]) { c.save(); c.translate(x, -5); c.rotate(r); c.fillRect(-4, -1, 8, 2); c.restore(); }
  c.fillStyle = '#d9a441'; rr(c, -14, -27, 28, 19, 5); c.fillStyle = '#a8742a'; rr(c, -14, -13, 28, 5, 3); c.fillStyle = '#ffd98a'; c.fillRect(-10, -25, 14, 2.4);
  c.fillStyle = '#123c46'; rr(c, -4, -24, 17, 10, 4); c.fillStyle = '#7dffe0'; const bl = t % 3 > 2.85; for (const x of [1, 9]) rr(c, x - 2, bl ? -19.5 : -22, 4, bl ? 1.5 : 6, 1.5);
  line(c, [[-7, -27], [-9, -35]], 2, '#7f8ea3'); c.fillStyle = Math.sin(t * 6) > 0 ? '#ff5a3c' : '#7a2c20'; el(c, -9, -36, 3.2, 3.2);
  c.fillStyle = '#b9c3cf'; poly(c, [[-14, -26], [-20, -36], [-9, -28]]); poly(c, [[14, -26], [20, -36], [9, -28]]);
  c.restore();
}

const foeKey = o => [wk(o.run), o.dance > 0 ? 1 : 0, o.ghost ? 1 : 0, o.theme || '', fr(o.t, 8, 9).toFixed(2)].join();
const foe = (nm, art, box) => (c, o) => { c.save(); c.globalAlpha *= o.alpha ?? 1; c.scale(o.face || 1, 1); pix(c, nm + foeKey(o), box, q => art(q, { ...o, alpha: 1, face: 1, t: fr(o.t, 8, 9), run: wk(o.run) * Math.PI / 2 + .7 })); c.restore(); };
const drawDraugr = foe('dr', draugrArt, [-36, -76, 72, 82]), drawTroll = foe('tr', trollArt, [-66, -124, 132, 130]);
const drawBot = (c, o) => { c.save(); c.scale((o.face || 1) * 1.12, 1.12); const q = o.spin ? Math.floor(o.spin / .8) % 8 * .785 : 0, r = Math.floor((o.run || 0) * 2) % 4 * .4; pix(c, ['bot', q, r, fr(o.t, 20, 6).toFixed(2)].join(), [-28, -46, 56, 52], g => botArt(g, { face: 1, spin: q, run: r, t: fr(o.t, 20, 6) })); c.restore(); };

// Things Not Up To Standard (Katla fixes them, and then she's on a roll)
function drawWrong(c, k, ok) { pix(c, 'wrong' + k + (ok ? 'ok' : ''), [-44, -106, 90, 110], q => wrongArt(q, k, ok)); }
function wrongArt(c, k, ok) {
  c.save();
  if (k === 0) { c.fillStyle = '#8f5230'; rr(c, -4, -60, 8, 60, 2); c.save(); c.translate(0, -52); c.rotate(ok ? 0 : .34); c.fillStyle = '#ffce3a'; rr(c, -30, -22, 60, 40, 4); c.fillStyle = '#bfe6f2'; c.fillRect(-25, -17, 50, 30); c.fillStyle = '#4fa07a'; poly(c, [[-25, 13], [-8, -6], [6, 13]]); c.fillStyle = '#2f7a62'; poly(c, [[-4, 13], [12, -10], [25, 13]]); c.restore(); }
  else if (k === 1) { if (ok) { c.fillStyle = '#4fa04a'; c.fillRect(-37, -36, 5, 36); c.fillRect(33, -36, 5, 36); c.fillRect(-37, -36, 75, 5); c.fillStyle = '#ffffff'; c.fillRect(-16, -64, 34, 24); c.fillStyle = '#4fa04a'; c.fillRect(-1, -42, 4, 8); line(c, [[-8, -52], [-1, -45], [11, -59]], 4, '#4fa04a'); } line(c, [[-28, -44], [-20, -44], [-14, -14], [20, -14]], 4, '#8a95a6'); c.strokeStyle = '#c3ccd8'; c.lineWidth = 3; c.strokeRect(-17, -40, 42, 22); for (let i = 1; i < 5; i++) line(c, [[-17 + i * 8.4, -40], [-17 + i * 8.4, -18]], 1.6, '#c3ccd8'); c.fillStyle = '#3d4654'; el(c, -10, -5, 5); el(c, 18, -5, 5); }
  else if (k === 2) { c.fillStyle = '#e8ecf2'; rr(c, -27, -56, 54, 56, 4); c.fillStyle = '#b9c3cf'; c.fillRect(-27, -10, 54, 10); c.fillStyle = '#46546a'; rr(c, -22, -48, 44, 35, 3); const q = ['#fff', '#8fe3ff', '#ffce3a', '#ff8fb8']; for (let i = 0; i < 4; i++) { c.fillStyle = q[i]; c.save(); c.translate(-14 + i * 9, ok ? -30 : -30 + (i % 2) * 7); c.rotate(ok ? 1.4 : i * 1.3); c.beginPath(); c.ellipse(0, 0, 10, 4, 0, 0, TAU); c.fill(); c.restore(); } }
  else { c.fillStyle = '#6f6a86'; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-30, -84); c.quadraticCurveTo(0, -104, 30, -86); c.lineTo(35, 0); c.fill(); c.fillStyle = '#8b86a4'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-10, -90); c.quadraticCurveTo(10, -98, 27, -84); c.lineTo(31, 0); c.fill(); c.fillStyle = '#ffd84a'; c.font = '12px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText(ok ? 'ALL' : 'WAGNA', 1, -58); c.fillText(ok ? 'HELP' : 'ROK', 1, -42); line(c, [[-14, -30], [16, -30]], 2, '#55507a'); line(c, [[-12, -22], [12, -22]], 2, '#55507a'); }
  c.restore();
}
function drawApple(c, x, y, t) { c.save(); c.translate(snap(x), snap(y + Math.sin(t * 3 + x * .05) * 3)); pix(c, 'apple', [-16, -18, 34, 34], q => appleArt(q, 0, 0)); c.restore(); }
function appleArt(c, x, y) { const b = 0; c.fillStyle = '#e59a12'; el(c, x - 4, y + b, 8, 9); el(c, x + 4, y + b, 8, 9); c.fillStyle = '#ffd23f'; el(c, x - 3, y + b - 1, 7, 7.5); el(c, x + 4, y + b - 1, 7, 7.5); c.fillStyle = '#fff6c8'; el(c, x - 5, y + b - 4, 2.2, 3, .5); line(c, [[x, y + b - 7], [x + 2, y + b - 12]], 2, '#6b3a20'); c.fillStyle = '#5fae4a'; el(c, x + 6, y + b - 11, 4.4, 2.4, -.4); }
function drawSock(c, x, y, t) { c.save(); c.translate(snap(x), snap(y + Math.sin(t * 2.4) * 4)); c.fillStyle = Math.sin(t * 6) > 0 ? '#fff0a0' : '#ffffff'; for (let i = 0; i < 4; i++) { const a = t * 1.2 + i * TAU / 4; c.fillRect(snap(Math.cos(a) * 26), snap(Math.sin(a) * 26), 3, 3); } pix(c, 'sock', [-16, -24, 42, 48], q => sockArt(q)); c.restore(); }
function sockArt(c) { c.save(); c.lineJoin = 'round'; line(c, [[-3, -13], [-3, 5], [8, 9]], 14, '#ff5f8a'); line(c, [[-3, -13], [-3, -10]], 14, '#fff'); line(c, [[-3, -4], [-3, -2]], 14, '#ffd84a'); c.fillStyle = '#fff'; el(c, 12, 9, 5, 7); c.restore(); }

// ---------- the family minivan, Naglfar
function drawVan(c, o) {
  const s = o.s || 1, r = Math.floor((o.roll || 0) * 3) % 4, tl = Math.round((o.tilt || 0) * 14) / 14, b = o.air ? 0 : Math.floor(o.t * 14) % 2;
  if (!o.empty) { c.save(); c.translate(-26 * s, (-92 - b) * s); if (tl) c.rotate(tl); if (s !== 1) c.scale(s / .999, s / .999); drawHero(c, 'kat', { t: o.t, face: 1, act: o.punch > 0 ? 'smash' : null }); c.restore(); }
  c.save(); c.scale(s, s); pix(c, ['van', r, tl, b, o.air ? 1 : 0, o.empty ? 1 : 0].join(), [-112, -150, 244, 172], q => vanArt(q, { ...o, t: 0, b, tilt: tl, roll: r * .4 })); c.restore();
}
function vanArt(c, o) {
  const t = o.t, b = -o.b; c.save(); c.rotate(o.tilt || 0);
  c.fillStyle = 'rgba(20,8,40,.25)'; if (!o.air) el(c, 0, 0, 92, 7);
  c.fillStyle = '#4a2318'; c.beginPath(); c.moveTo(-92, -28 + b); c.quadraticCurveTo(-104, -76 + b, -98, -104 + b); c.quadraticCurveTo(-84, -96 + b, -78, -78 + b); c.lineTo(-70, -28 + b); c.fill();
  const g = c.createLinearGradient(0, -96, 0, -12); g.addColorStop(0, '#f7d9a0'); g.addColorStop(.5, '#e8b45c'); g.addColorStop(1, '#b8762c'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-90, -20 + b); c.lineTo(-88, -74 + b); c.quadraticCurveTo(-84, -94 + b, -62, -94 + b); c.lineTo(26, -94 + b); c.quadraticCurveTo(44, -92 + b, 60, -60 + b); c.quadraticCurveTo(92, -56 + b, 96, -36 + b); c.lineTo(96, -18 + b); c.quadraticCurveTo(0, -8 + b, -90, -20 + b); c.fill();
  c.strokeStyle = 'rgba(120,64,20,.35)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-84 + i * 20, -50 + b + (i % 3) * 5); c.lineTo(-70 + i * 20, -44 + b + (i % 2) * 9); c.stroke(); }
  // windows with faces
  c.fillStyle = '#2f5b7a'; c.beginPath(); c.roundRect(-78, -86 + b, 46, 28, 6); c.fill(); c.beginPath(); c.moveTo(4, -86 + b); c.lineTo(26, -86 + b); c.quadraticCurveTo(36, -84 + b, 48, -58 + b); c.lineTo(4, -58 + b); c.fill(); c.beginPath(); c.roundRect(-27, -86 + b, 26, 28, 5); c.fill();
  if (!o.empty && sheetC) { const q = SPR.mak_s0, r = SPR.kar_s0; c.save(); c.beginPath(); c.moveTo(4, -86 + b); c.lineTo(26, -86 + b); c.quadraticCurveTo(36, -84 + b, 48, -58 + b); c.lineTo(4, -58 + b); c.clip(); c.drawImage(sheetC, q[0], q[1] + 11, q[2], 24, -15, -88 + b, 66, 36); c.restore(); c.save(); c.beginPath(); c.roundRect(-78, -86 + b, 46, 28, 6); c.clip(); c.drawImage(sheetC, r[0], r[1] + 15, r[2], 24, -88, -88 + b, 66, 36); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.22)'; poly(c, [[28, -84 + b], [35, -84 + b], [22, -58 + b], [14, -58 + b]]); poly(c, [[-70, -86 + b], [-62, -86 + b], [-72, -58 + b], [-78, -58 + b]]);
  // shields along the side
  ['#f0502f', '#14a89c', '#8a6cf0', '#ffce3a'].forEach((q, i) => { const x = -62 + i * 34; c.fillStyle = '#5a3a22'; el(c, x, -40 + b, 13); c.fillStyle = q; el(c, x, -40 + b, 10.5); c.fillStyle = '#e6ebf2'; el(c, x, -40 + b, 4); });
  c.fillStyle = '#fff3b0'; el(c, 90, -38 + b, 6, 7); c.fillStyle = '#6b3a20'; rr(c, 74, -24 + b, 26, 7, 3); rr(c, -98, -24 + b, 26, 7, 3);
  // dragon prow
  limb(c, 86, -52 + b, 106, -70 + b, 100, -96 + b, 10, '#7a3a20'); c.fillStyle = '#7a3a20'; c.beginPath(); c.moveTo(94, -106 + b); c.quadraticCurveTo(108, -114 + b, 124, -98 + b); c.lineTo(120, -91 + b); c.lineTo(100, -90 + b); c.fill(); c.fillStyle = '#ffd84a'; el(c, 107, -102 + b, 3); c.fillStyle = '#f0502f'; poly(c, [[95, -106 + b], [88, -116 + b], [101, -109 + b]]);
  for (const x of [-56, 58]) { c.fillStyle = '#2a1d38'; el(c, x, -14, 18); c.fillStyle = '#c9d2dc'; el(c, x, -14, 10); c.save(); c.translate(x, -14); c.rotate(o.roll || 0); c.fillStyle = '#7f8ea3'; for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); c.fillRect(2, -1.5, 7, 3); } c.restore(); }
  c.restore();
}

// ---------- worlds. Each has a fixed sky and two repeating strips.
const WORLDS = {
  midgard: { sky: ['#1c1a4a', '#3d4f9a', '#a9c4ea'], far: '#4a5a9a', mid: '#3a3f7c', near: '#28295c', cap: '#f4f8ff', capd: '#b9cdf0', earth: ['#5a4a78', '#2f2350'], stone: '#75648f', haz: ['#3b8fc2', '#1f4f8f'], sun: '#e6edf5' },
  summer: { sky: ['#3fa9f0', '#8fdcf5', '#fff3dc'], far: '#8fb8d8', mid: '#6dbb4f', near: '#4fa04a', cap: '#8ccf5a', capd: '#4fa04a', earth: ['#b5764a', '#6b3a20'], stone: '#d9a066', haz: ['#8fdcf5', '#3fa9f0'], sun: '#ffd23f' },
  under: { sky: ['#1a1024', '#2c1a34', '#3d2440'], far: '#33203c', mid: '#291830', near: '#1c1024', cap: '#8f5230', capd: '#5a3020', earth: ['#6b3a20', '#3b2418'], stone: '#8f6a48', haz: ['#3b8fc2', '#1f4f8f'], sun: '#1a1024' },
  nifl: { sky: ['#3fb3c9', '#9be3e4', '#eafcf4'], far: '#8fd2dd', mid: '#5fb0c8', near: '#2f7da6', cap: '#ffffff', capd: '#a6e4f2', earth: ['#3d86b0', '#1c4a7c'], stone: '#57a3c9', haz: ['#a8f06a', '#3f9e4c'], sun: '#ffffff' },
  musp: { sky: ['#5c1433', '#c4352c', '#ff9a3c'], far: '#a32c33', mid: '#6c1a33', near: '#451030', cap: '#ff8a3c', capd: '#c43f22', earth: ['#5a1f33', '#2b0f26'], stone: '#7a2f3c', haz: ['#ffd84a', '#f0502f'], sun: '#ffe08a' },
  bifrost: { sky: ['#2a1a63', '#7a3fa8', '#ff8fb0'], far: '#6a45b0', mid: '#4c2f94', near: '#35206f', cap: '#fff', capd: '#ccc', earth: ['#35206f', '#1c1148'], stone: '#5a3fa0', haz: ['#fff', '#fff'], sun: '#fff' },
  final: { sky: ['#1f1440', '#5a2a6a', '#d8668a'], far: '#5a3478', mid: '#3d2460', near: '#2a184a', cap: '#d9c8ff', capd: '#8f78cf', earth: ['#46307a', '#20123f'], stone: '#5c4494', haz: ['#ff8fb0', '#8a3f8a'], sun: '#120a24' },
};
const STRIP = 1536, strips = {};
function ridge(c, W, H, base, amps, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) { let y = base; for (const [n, a, p, sharp] of amps) { const v = Math.sin(x / W * TAU * n + p); y -= a * (sharp ? 1 - Math.abs(v) * 1.6 : v); } c.lineTo(x, y); } c.lineTo(W, H); c.fill(); }
function strip(name, layer) {
  const k = name + layer; if (strips[k]) return strips[k];
  const W = STRIP, H = 640, [cv, c] = soft(W / PX, Math.ceil(H / PX)), w = WORLDS[name]; c.scale(1 / PX, 1 / PX);
  let seed = 7 + layer * 31 + name.length * 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wrap = (x, half, f) => { for (const q of [x - W, x, x + W]) if (q > -half && q < W + half) { c.save(); c.translate(q, 0); f(); c.restore(); } };
  if (name === 'midgard' || name === 'final' || name === 'summer') {
    if (layer === 0) { ridge(c, W, H, 330, [[3, 90, .4, 1], [7, 32, 1, 1]], w.far); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lt(w.far, .45); for (let i = 0; i < 26; i++) { const x = R() * W, y = 150 + R() * 130; poly(c, [[x, y], [x + 60, y + 70], [x + 26, y + 56], [x, y + 84], [x - 18, y + 54], [x - 52, y + 70]]); } c.globalCompositeOperation = 'source-over'; }
    else if (layer === 1) {
      ridge(c, W, H, 420, [[2, 34, 2], [5, 14, .7]], w.mid);
      for (let i = 0; i < 6; i++) { const x = i * 256 + R() * 90, y = 418 + R() * 20, s = .8 + R() * .5; wrap(x, 120, () => { c.translate(0, y); c.scale(s, s); c.fillStyle = dk(w.mid, .3); c.fillRect(-46, -26, 92, 60); c.fillStyle = name === 'final' ? '#4a2f74' : '#c4452f'; c.beginPath(); c.moveTo(-66, -18); c.quadraticCurveTo(0, -92, 66, -18); c.closePath(); c.fill(); c.fillStyle = lt(name === 'final' ? '#4a2f74' : '#c4452f', .75); c.beginPath(); c.moveTo(-66, -18); c.quadraticCurveTo(0, -92, 66, -18); c.quadraticCurveTo(0, -72, -66, -18); c.fill(); line(c, [[-6, -54], [-24, -82]], 5, dk(w.mid, .4)); line(c, [[6, -54], [24, -82]], 5, dk(w.mid, .4)); c.fillStyle = '#ffd84a'; rr(c, -8, -14, 16, 26, [8, 8, 0, 0]); c.fillRect(-34, -8, 10, 10); c.fillRect(24, -8, 10, 10); }); }
    } else { ridge(c, W, H, 500, [[3, 16, 1], [8, 8, 2]], w.near); for (let i = 0; i < 26; i++) { const x = R() * W, y = 505 + R() * 20, h = 80 + R() * 110; wrap(x, 60, () => { c.fillStyle = w.near; c.fillRect(-4, y - 20, 8, 40); for (let q = 0; q < 4; q++) { const yy = y - h * .24 * q, ww = (h * .3) * (1 - q * .2); c.fillStyle = w.near; poly(c, [[-ww, yy], [0, yy - h * .42], [ww, yy]]); c.fillStyle = lt(w.near, .3); poly(c, [[2, yy - h * .4], [ww, yy], [ww * .35, yy - 6]]); } }); } }
  } else if (name === 'nifl') { // the back of the fridge
    const jar = (x, y, s, col, kind) => wrap(x, 140, () => { c.translate(0, y); c.scale(s, s); c.fillStyle = col; if (kind === 0) { rr(c, -34, -92, 68, 92, 10); c.fillStyle = lt(col, .4); rr(c, -38, -108, 76, 20, 5); c.fillStyle = lt(col, .22); rr(c, -26, -64, 52, 34, 4); } else if (kind === 1) { poly(c, [[-32, 0], [-32, -96], [0, -128], [32, -96], [32, 0]]); c.fillStyle = lt(col, .35); poly(c, [[0, -128], [32, -96], [32, 0], [8, 0], [8, -96]]); rr(c, -14, -140, 28, 16, 3); } else if (kind === 2) { rr(c, -62, -46, 124, 46, 9); c.fillStyle = lt(col, .4); rr(c, -68, -58, 136, 16, 5); c.fillStyle = dk(col, .12); el(c, -20, -20, 9, 6); el(c, 18, -17, 12, 7); } else { rr(c, -18, -70, 36, 70, 9); rr(c, -9, -112, 18, 48, 4); c.fillStyle = lt(col, .4); rr(c, -11, -120, 22, 12, 3); } });
    if (layer === 0) { c.fillStyle = w.far; for (const y of [250, 440]) { c.fillStyle = lt(w.far, .35); c.fillRect(0, y, W, 12); c.fillStyle = dk(w.far, .08); c.fillRect(0, y + 12, W, 6); for (let i = 0; i < 9; i++) jar(i * 170 + R() * 50, y, 1.05 + R() * .3, w.far, Math.floor(R() * 4)); } c.fillStyle = w.far; c.fillRect(0, 560, W, 80); }
    else if (layer === 1) { ridge(c, W, H, 470, [[3, 22, 0], [7, 9, 1]], w.mid); for (let i = 0; i < 7; i++) jar(i * 220 + R() * 90, 478, 1.3 + R() * .5, w.mid, Math.floor(R() * 4)); }
    else { ridge(c, W, H, 545, [[4, 14, 0], [9, 8, 1]], w.near); for (let i = 0; i < 34; i++) { const x = R() * W, h = 30 + R() * 90; wrap(x, 30, () => { c.fillStyle = w.near; poly(c, [[-14, 0], [14, 0], [2, h]]); c.fillStyle = lt(w.near, .4); poly(c, [[2, 0], [14, 0], [2, h]]); }); } c.fillStyle = w.near; c.fillRect(0, 0, W, 5); }
  } else if (name === 'musp') {
    if (layer === 0) { ridge(c, W, H, 390, [[2, 80, 0, 1], [5, 40, 1, 1]], w.far); for (let i = 0; i < 3; i++) { const x = 220 + i * 512; wrap(x, 260, () => { c.fillStyle = dk(w.far, .15); c.beginPath(); c.moveTo(-190, 470); c.quadraticCurveTo(-60, 330, -44, 170); c.lineTo(44, 170); c.quadraticCurveTo(60, 330, 190, 470); c.fill(); c.fillStyle = '#ffce3a'; el(c, 0, 172, 44, 9); c.fillStyle = '#ff8a3c'; c.beginPath(); c.moveTo(-16, 172); c.quadraticCurveTo(-8, 260, -22, 330); c.quadraticCurveTo(4, 300, 8, 240); c.quadraticCurveTo(14, 270, 22, 280); c.lineTo(20, 172); c.fill(); }); } }
    else if (layer === 1) { ridge(c, W, H, 470, [[3, 26, 0], [6, 14, 2]], w.mid); for (let i = 0; i < 3; i++) { wrap(i * 512 + 330, 220, () => { c.translate(0, 480); c.fillStyle = dk(w.mid, .25); line(c, [[-60, -70], [-86, 20]], 10, dk(w.mid, .3)); line(c, [[60, -70], [86, 20]], 10, dk(w.mid, .3)); c.beginPath(); c.moveTo(-124, -140); c.quadraticCurveTo(-110, -52, 0, -50); c.quadraticCurveTo(110, -52, 124, -140); c.fill(); c.fillStyle = '#ff6a2a'; c.fillRect(-122, -146, 244, 9); for (let q = 0; q < 4; q++) { c.fillStyle = '#8f3a20'; rr(c, -108 + q * 56, -164, 46, 18, 8); c.fillStyle = '#c4603a'; rr(c, -104 + q * 56, -163, 38, 5, 3); } }); } }
    else { ridge(c, W, H, 540, [[5, 24, 0, 1], [11, 12, 1, 1]], w.near); for (let i = 0; i < 16; i++) { const x = R() * W, h = 60 + R() * 120; wrap(x, 40, () => { c.fillStyle = w.near; c.beginPath(); c.moveTo(-20, 560); c.quadraticCurveTo(-6, 540 - h * .5, 2, 540 - h); c.quadraticCurveTo(10, 540 - h * .4, 24, 560); c.fill(); }); } }
  } else if (name === 'under') { // roots, burrows and one very happy bulldog's old bones
    if (layer === 0) { ridge(c, W, H, 360, [[3, 60, .4], [7, 22, 1]], w.far); for (let i = 0; i < 16; i++) { const x = R() * W, y = 420 + R() * 140; wrap(x, 60, () => { c.fillStyle = dk(w.far, .4); el(c, 0, y, 34 + R() * 20, 22); }); } }
    else if (layer === 1) { ridge(c, W, H, 460, [[2, 30, 2], [5, 16, .7]], w.mid); for (let i = 0; i < 18; i++) { const x = R() * W, h = 90 + R() * 210; wrap(x, 50, () => { line(c, [[0, 0], [8, h * .4], [-6, h * .7], [4, h]], 7, lt(w.mid, .14)); line(c, [[8, h * .4], [26, h * .62]], 4, lt(w.mid, .14)); }); } }
    else { ridge(c, W, H, 545, [[4, 16, 0], [9, 8, 1]], w.near); for (let i = 0; i < 12; i++) { const x = R() * W; wrap(x, 40, () => { c.save(); c.translate(0, 560 + R() * 30); c.rotate(R() * 2 - 1); c.fillStyle = '#b9a88a'; c.fillRect(-18, -3, 36, 6); for (const [a, b] of [[-18, -4], [-18, 4], [18, -4], [18, 4]]) el(c, a, b, 5); c.restore(); }); } }
  } else { // bifrost sky
    if (layer === 0) { for (let i = 0; i < 9; i++) { const x = i * 170 + R() * 60, y = 330 + R() * 160; wrap(x, 200, () => { c.fillStyle = w.far; for (let q = 0; q < 6; q++) el(c, -90 + q * 34, y + Math.abs(q - 2.5) * 9, 40, 30 - Math.abs(q - 2.5) * 5); c.fillRect(-120, y + 14, 240, 0); }); } }
    else if (layer === 1) { for (let i = 0; i < 5; i++) { wrap(i * 307 + 120, 160, () => { const y = 250 + (i % 3) * 60; c.fillStyle = w.mid; c.beginPath(); c.moveTo(-110, y); c.quadraticCurveTo(-60, y + 120, 0, y + 170); c.quadraticCurveTo(50, y + 100, 110, y); c.fill(); c.fillStyle = lt(w.mid, .25); el(c, 0, y, 110, 14); c.fillStyle = dk(w.mid, .15); c.fillRect(-44, y - 70, 88, 72); c.fillStyle = '#ffce3a'; c.beginPath(); c.moveTo(-60, y - 62); c.quadraticCurveTo(0, y - 140, 60, y - 62); c.fill(); c.fillRect(-10, y - 30, 20, 32); }); } }
    else { for (let i = 0; i < 12; i++) { const x = R() * W, y = 560 + R() * 60; wrap(x, 180, () => { c.fillStyle = w.near; for (let q = 0; q < 6; q++) el(c, -100 + q * 40, y + Math.abs(q - 2.5) * 8, 46, 34); }); } }
  }
  c.putImageData(quantize(c, cv.width, cv.height, true), 0, 0); return strips[k] = cv;
}
function drawWorld(c, name, camx, W, H, t, o = {}) {
  const w = WORLDS[name], g = c.createLinearGradient(0, 0, 0, H); (o.dawn ? ['#6f8fe0', '#ffb08a', '#fff0b8'] : w.sky).forEach((q, i) => g.addColorStop([0, .5, .95][i], q)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (name === 'bifrost' || (!o.dawn && (name === 'final' || name === 'midgard'))) { c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = (i * 197.3 - camx * .02 % W + W * 4) % W, y = (i * 91.7) % (H * .6); c.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * 1.3 + i)); el(c, x, y, i % 7 ? 1.3 : 2.4); } c.globalAlpha = 1; }
  const sx = W * .72 - camx * .012, sy = H * .27;
  if (o.dawn) { c.fillStyle = '#ffe6b0'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .08, r = 62 + (i % 2) * 9; el(c, sx + Math.cos(a) * r, sy + Math.sin(a) * r, 7); } c.fillStyle = '#fff0a0'; el(c, sx, sy, 54); c.fillStyle = '#ffffff'; el(c, sx, sy, 48); if (o.ball) { c.fillStyle = '#d4ef8a'; el(c, sx, sy, 48); c.save(); c.beginPath(); c.arc(sx, sy, 48, 0, TAU); c.clip(); c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.arc(sx - 58, sy - 14, 44, 0, TAU); c.stroke(); c.beginPath(); c.arc(sx + 58, sy + 14, 44, 0, TAU); c.stroke(); c.restore(); } }
  else if (name === 'midgard' || name === 'final') { // where the sun used to be: a cold cracked ring, and the northern lights
    for (let i = 0; i < 3; i++) { c.fillStyle = ['rgba(125,230,210,.17)', 'rgba(109,187,79,.13)', 'rgba(143,120,207,.2)'][i]; c.beginPath(); for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, H * (.12 + i * .07) + Math.sin(x * .008 + t * .25 + i * 2) * 26); for (let x = W + 24; x >= 0; x -= 24) c.lineTo(x, H * (.25 + i * .07) + Math.sin(x * .006 + t * .2 + i) * 30); c.fill(); }
    c.fillStyle = 'rgba(28,26,74,.55)'; el(c, sx, sy, 38); c.strokeStyle = '#8a96ac'; c.lineWidth = 6; for (const [a, b] of [[.3, 2.2], [2.6, 4.3], [4.7, 6.2]]) { c.beginPath(); c.arc(sx, sy, 42, a, b); c.stroke(); } }
  else if (name === 'nifl' || name === 'musp' || name === 'summer') { c.fillStyle = w.sun; c.globalAlpha = .22; el(c, sx, sy, 100); c.globalAlpha = .3; el(c, sx, sy, 72); c.globalAlpha = 1; el(c, sx, sy, 48); }
  const yo = H - 624; [.12, .3, .55].forEach((k, i) => { const s = strip(name, i), off = ((camx * k + (i === 0 && !calm ? t * 3 * (name === 'bifrost') : 0)) % STRIP + STRIP) % STRIP; for (let x = -snap(off); x < W; x += STRIP) c.drawImage(s, x, snap(yo + (name === 'nifl' && i === 2 ? -yo : 0)), STRIP, s.height * PX); });
}

// ---------- portraits for dialogue and menus
const PBG = { rubble: '#ffe6b0', solo: '#8fdcf5', jupiter: '#ffc68a', bot: '#7de6d2', stone: '#c9b8ff', odin: '#8fdcf5' };
function drawPortrait(cv, who, o = {}) {
  const c = cv.getContext('2d'), S = cv.width; c.imageSmoothingEnabled = false; c.clearRect(0, 0, S, S); if (who === 'pop' && (o.rain || Store.d.road)) who = 'popR'; const big = SPR['P_' + who + (o.e || 0)]; if (big) { if (sheetC) c.drawImage(sheetC, big[0], big[1], 96, 96, 0, 0, S, S); return; } const [v, q] = soft(48, 48); q.save();
  if (SPR['p_' + who]) { const r = SPR['p_' + who]; if (sheetC) q.drawImage(sheetC, r[0], r[1] + 2, 48, 48, 0, 0, 48, 48); }
  else {
    q.fillStyle = PBG[who] || '#eee'; q.fillRect(0, 0, 48, 48);
    if (who === 'bot') { q.translate(24, 43); q.scale(1 / PX, 1 / PX); pix(q, 'pbot', [-50, -76, 100, 86], g => { g.scale(1.6, 1.6); botArt(g, { t: 1, face: 1 }); }); }
    else if (who === 'odin') { q.fillStyle = '#ffd23f'; q.fillRect(0, 34, 48, 14); q.fillStyle = '#ffffff'; q.fillRect(8, 14, 32, 23); q.fillStyle = '#b9c4d4'; for (let i = 0; i < 16; i++) { q.fillRect(8 + i, 14 + i * .7, 1, 1); q.fillRect(39 - i, 14 + i * .7, 1, 1); } q.fillStyle = '#e0402a'; q.fillRect(20, 23, 8, 8); q.fillStyle = '#fff0a0'; q.fillRect(23, 25, 2, 4); q.strokeStyle = '#0c0812'; q.strokeRect(7.5, 13.5, 33, 24); }
    else { q.fillStyle = '#0c0812'; q.fillRect(9, 5, 31, 43); q.fillStyle = '#8a96ac'; q.fillRect(10, 6, 29, 42); q.fillStyle = '#b9c4d4'; q.fillRect(10, 6, 29, 4); q.fillStyle = '#5d6880'; q.fillRect(34, 10, 5, 38); q.fillStyle = '#ffd23f'; q.font = '24px "Press Start 2P", monospace'; q.textAlign = 'center'; q.fillText(o.letter || 'W', 23, 38); }
  }
  q.restore(); q.putImageData(quantize(q, 48, 48), 0, 0); c.drawImage(v, 0, 0, S, S);
}
