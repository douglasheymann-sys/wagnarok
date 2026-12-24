// Wagnarok — the 8-bit look. Everything is drawn on a small canvas (1 art pixel = 1.5 world units),
// snapped to one fixed palette, then blown up with hard edges.
const PX = 1.5;
const PAL = ('0c0812 2a1238 3d1d52 4b3a68 6a4a78 8f78cf c9b8ff ffffff 1c2a52 24407c 2f6fb0 3fa9f0 8fdcf5 dff6fb 0b4a50 0b6d70 14a89c 7de6d2 ' +
  '1f4a2c 2b7a3c 4fa04a 8ccf5a d4ef8a 3b2418 6b3a20 8f5230 b5764a d9a066 f3bd92 ffdcc2 fff3dc cdb48a 8f8678 5a4a3a ' +
  '6e1626 a72a1d e0402a ff7a3c ffae3c ffd23f fff0a0 b8841a 8a2f5a d04a78 ff5f8a ffa0bc ffd2de 5638b8 8a6cf0 ' +
  '3a4254 5d6880 8a96ac b9c4d4 e6edf5 7a5b92 a86a94 c77a94 ff9a70 ffc68a ffe6b0 451030 7a1f3c 3d86b0 74c4d8 b0e8ec e6b45c a87a34 6dbb4f 7d9a58 a9c47f 5e7a44 8fb7a0').split(' ').map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)));
const LUT = (() => { // nearest palette colour for every 15-bit colour
  const t = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8.2258, g = (i >> 5 & 31) * 8.2258, b = (i & 31) * 8.2258; let m = 1e9, k = 0; for (let j = 0; j < PAL.length; j++) { const p = PAL[j], dr = p[0] - r, dg = p[1] - g, db = p[2] - b, rm = (p[0] + r) / 2, d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db; if (d < m) { m = d; k = j; } } const p = PAL[k]; t[i] = 0xff000000 | p[2] << 16 | p[1] << 8 | p[0]; } return t;
})();
function soft(w, h) { const v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w)); v.height = Math.max(1, Math.round(h)); const c = v.getContext('2d', { willReadFrequently: true }); c.imageSmoothingEnabled = false; return [v, c]; }
function quantize(c, w, h, cut) { // snap to palette; with cut, edges become fully solid or fully clear
  const d = c.getImageData(0, 0, w, h), a = new Uint32Array(d.data.buffer); for (let i = 0; i < a.length; i++) { const v = a[i], al = v >>> 24; if (cut) { if (al < 118) { a[i] = 0; continue; } } else if (!al) continue; a[i] = LUT[(v & 0xf8) << 7 | (v >> 6 & 0x3e0) | (v >> 19 & 31)]; } return d;
}
const INK = 0xff12080c, sheet = new Image(); let sheetC = null;
const sheetReady = new Promise(r => { sheet.onload = () => { const [v, c] = soft(sheet.width, sheet.height); c.drawImage(sheet, 0, 0); sheetC = v; rainbowPop(); r(); }; sheet.onerror = r; sheet.src = SHEET_URL; });
// Pop Pop after the rainbow road: same drawing, with his hair, beard and clothes dyed. Skin, lines and boots stay as they are.
function rainbowPop() {
  const R = [['a72a1d', 'e0402a', 'ff9a70'], ['b5500f', 'ff7a3c', 'ffc68a'], ['b8841a', 'ffd23f', 'fff0a0'], ['2b7a3c', '4fa04a', '8ccf5a'], ['2f6fb0', '3fa9f0', '8fdcf5'], ['5638b8', '8a6cf0', 'c9b8ff'], ['d04a78', 'ff5f8a', 'ffa0bc']].map(q => q.map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))));
  const [v, c] = soft(sheetC.width, sheetC.height + 266); c.drawImage(sheetC, 0, 0); let x = 0, y = sheetC.height + 2; const dye = (src, dst, big) => {
    const q = SPR[src]; if (!q) return; if (x + q[2] > v.width) { x = 0; y += 98; } const d = c.getImageData(q[0], q[1], q[2], q[3]), a = d.data; for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[2]; i++) {
      const o = (j * q[2] + i) * 4, r = a[o], g = a[o + 1], b = a[o + 2]; if (a[o + 3] < 100) continue; const l = r * .3 + g * .59 + b * .11, mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (l < 34) continue; let k = -1;
      const gray = mx - mn < (big ? 38 : 30); if (big ? gray && l > 120 : gray && j < 28) k = Math.floor((i * 1.1 + j * .55) / (big ? 10 : 4.6)); // hair and beard, in stripes
      else if (big ? j > 58 && r < 205 && !(b > r + 30) && (i < 34 || i > 76 || j > 86) && l < 165 : j > 27 && j < 54 && !(r > 215 && r - b > 40)) k = Math.floor(big ? i / 9 : (j - 27) / 3.9); if (k < 0) continue; const s = R[k % 7][big ? (l > 215 ? 2 : l > 158 ? 1 : 0) : l > 200 ? 2 : l > 88 ? 1 : 0]; a[o] = s[0]; a[o + 1] = s[1]; a[o + 2] = s[2]; }
    c.putImageData(d, x, y); SPR[dst] = [x, y, q[2], q[3]]; x += q[2] + 1; };
  dye('pop0', 'popR0', 0); for (let i = 0; i < 7; i++) dye('P_pop' + i, 'P_popR' + i, 1); sheetC = v;
}
const snap = v => Math.round(v / PX) * PX;
// draw one sprite; (ax, ay) is the anchor inside it in art pixels
function spr(c, k, x, y, flip = 1, ax, ay, s = PX) { const q = SPR[k]; if (!q || !sheetC) return; ax ??= q[2] / 2; ay ??= q[3]; c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); if (flip < 0) c.scale(-1, 1); c.drawImage(sheetC, q[0], q[1], q[2], q[3], -ax * s, -ay * s, q[2] * s, q[3] * s); c.restore(); }
const man = (c, k, x, y, flip) => spr(c, k, x, y, flip, 22, 60);
// turn any drawing into a cached, outlined pixel sprite. Box is [left, top, width, height] round the origin, in world units.
const pcache = new Map();
let SNOWY = 0; // when set, sprites get a coat of snow
function frost(a, w, h, seed) {
  const L = v => (v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11, W = 0xffffffff, S = 0xfff5ede6, D = 0xffd4c4b9, B = 0xffac968a;
  for (let i = 0; i < a.length; i++) { const v = a[i]; if (!v || v === INK) continue; const r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; if (g > r + 12 && g > b + 8) { const l = L(v); a[i] = l > 150 ? W : l > 105 ? S : l > 70 ? D : B; } }
  for (let x = 0; x < w; x++) { let run = 9; for (let y = 0; y < h; y++) { const i = y * w + x, on = a[i] !== 0; if (!on) { run++; continue; } if (run > 5 && y < h - 7) { const n = 3 + Math.floor((Math.sin(x * .9 + seed) + Math.sin(x * .37)) * 1.2 + 1.4); for (let k = 0; k <= n && y + k < h; k++) { const j = i + k * w; if (!a[j]) break; if (a[j] !== INK || k) a[j] = k === n ? D : W; } y += n; } run = 0; } }
}
function pix(c, key, box, fn, line = true) {
  if (SNOWY) key += '*'; let v = pcache.get(key);
  if (!v) {
    const w = Math.ceil(box[2] / PX) + 2, h = Math.ceil(box[3] / PX) + 2, [cv, q] = soft(w, h); q.save(); q.scale(1 / PX, 1 / PX); q.translate(-box[0] + PX, -box[1] + PX); fn(q); q.restore();
    const d = quantize(q, w, h, true), a = new Uint32Array(d.data.buffer); if (SNOWY) frost(a, w, h, key.length); if (line) { const b = a.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!b[i] && ((x && b[i - 1]) || (x < w - 1 && b[i + 1]) || (y && b[i - w]) || (y < h - 1 && b[i + w]))) a[i] = INK; } } q.putImageData(d, 0, 0);
    v = cv; if (pcache.size > 700) pcache.delete(pcache.keys().next().value); pcache.set(key, v);
  }
  c.imageSmoothingEnabled = false; c.drawImage(v, box[0] - PX, box[1] - PX, v.width * PX, v.height * PX);
}
const fr = (t, n = 8, fps = 7) => Math.floor(t * fps) % n / fps; // a looping, stepped clock for sprite animation
const wk = r => Math.floor((r || 0) / (Math.PI / 2)) % 4;          // four-step walk
