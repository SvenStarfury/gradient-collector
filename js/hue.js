// Hue: the names and colors of the 24 parts of the circle, a gradient's strongest color, and the order a collection shows in.
import { V, by, coll } from './store.js';
import { graded } from './grade.js';
import { lch, r2h, unlch, inGamut, lchToLab } from './color.js';
import { key, apart } from './auto.js';

export const GREY = .04;       // OKLCH chroma under this counts as grey
export const ALL_GREY = .05;   // all grey: nothing in it goes over this chroma (a barely tinted stop is fine)
export const NAMES = [[0, 'pink'], [1.6, 'red'], [3.8, 'orange'], [6.6, 'yellow'], [9.5, 'green'], [12.4, 'teal'], [14.6, 'cyan'], [17.2, 'blue'], [19.7, 'violet'], [22, 'magenta']];
export const HUES = [...Array(24).keys()], hueName = i => NAMES.map(([a, n]) => [Math.min(Math.abs(a - i), 24 - Math.abs(a - i)), n]).sort((a, b) => a[0] - b[0])[0][1];
export const hueColor = (i, L = .66, C = .13) => r2h(unlch([L, C, i * 15 + 7.5]));

// The hue there is most color of, in degrees, or -1 when all of it is grey. Cached by content.
const memo = new Map();
export function strongest(g) {
  const k = key(g); let o = memo.get(k); if (o != null) return o; const f = graded(g), w = Array(72).fill(0); let most = 0;
  for (let i = 0; i < 100; i++) { const [, C, h] = lch(f(i / 99)); most = Math.max(most, C); if (C >= GREY) w[Math.floor(h / 5) % 72] += C; }
  const s = w.map((_, i) => { let t = 0; for (let d = -5; d <= 5; d++) t += w[(i + d + 72) % 72] * Math.exp(-d * d / 8); return t; }); // neighbors count too, so one odd sample can't win
  o = most < ALL_GREY ? -1 : s.indexOf(Math.max(...s)) * 5 + 2.5; if (memo.size > 3000) memo.clear(); memo.set(k, o); return o;
}
// Which bar a gradient is in: 0 to 23 round the circle, 24 for all grey.
export const part = g => { const h = strongest(g); return h < 0 ? 24 : Math.floor(h / 15) % 24; };

// The colors of a basic gradient for an empty bar: the hue at its most vivid in the core, its neighbors to either side, dark to light.
// Turned a little when the neighbors would pull the strongest color into the next bar.
function around(h) {
  let L = 0, C = 0; for (let l = .45; l < .93; l += .01) { let c = .36; while (c > 0 && !inGamut(lchToLab([l, c, h]))) c -= .004; if (c > C) { L = l; C = c; } }
  return [[.2, .09, -35], [L * .7, C * .85, -15], [L, C * .95, 0], [L + (1 - L) * .45, C * .55, 20], [.95, .05, 40]].map(([l, c, d]) => r2h(unlch([l, c, (h + d + 360) % 360])));
}
export function fillFor(i) {
  if (i > 23) return ['#17181A', '#8B8B8B', '#F1EFEA']; const mid = i * 15 + 7.5, turns = Array.from({ length: 31 }, (_, k) => (k % 2 ? -1 : 1) * Math.ceil(k / 2));
  for (const d of turns) { const c = around((mid + d + 360) % 360); if (part({ interp: 'smooth', space: 'oklab', stops: c.map((x, k) => ({ p: k / 4, c: x })) }) === i) return c; } return around(mid);
}

// The collection as it shows and exports. By hue and random are only views: `ids` keeps your own order and is never sorted.
export const byHue = () => V.order === 'hue', byMix = () => V.order === 'random', view = () => byHue() || byMix();
export function lined() {
  const c = coll(), L = c.ids; if (byMix()) return mixed(c); if (!byHue()) return [...L]; const h = new Map(L.map(id => { const x = strongest(by(id)); return [id, x < 0 ? 999 : x]; }));
  return [...L].sort((a, b) => h.get(a) - h.get(b));
}
// The kept shuffle, matched to what is in the collection now: new ones go last.
export const mixed = c => { const m = c.mix || [], has = new Set(c.ids), old = new Set(m); return [...m.filter(id => has.has(id)), ...c.ids.filter(id => !old.has(id))]; };

// How alike two gradients look in a list, 0 to 1: mostly their strongest color (grey is a color of its own), then the whole ramp.
function alike(a, b) {
  const x = strongest(a), y = strongest(b), d = Math.abs(x - y), hue = x < 0 && y < 0 ? 1 : x < 0 || y < 0 ? 0 : Math.max(0, 1 - Math.min(d, 360 - d) / 75); return .75 * hue + .25 * Math.max(0, 1 - apart(a, b) / .25);
}
// A random order that keeps lookalikes apart: starts from a plain shuffle, then swaps pairs as long as that puts more distance between them.
const NEAR = [0, 1, .45, .2]; // how much it matters 1, 2 and 3 places away
export function shuffle(ids, last = []) {
  const n = ids.length, G = ids.map(by), sim = G.map(a => G.map(b => alike(a, b) ** 2)); let L;
  for (let go = 0; go < 9; go++) {
    L = ids.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    const cost = i => { let s = 0; for (let d = 1; d < 4; d++) { if (i >= d) s += NEAR[d] * sim[L[i]][L[i - d]]; if (i + d < n) s += NEAR[d] * sim[L[i]][L[i + d]]; } return s; };
    for (let k = 0; k < n * 80 && n > 3; k++) { const i = Math.floor(Math.random() * n), j = Math.floor(Math.random() * n), was = cost(i) + cost(j); [L[i], L[j]] = [L[j], L[i]]; if (cost(i) + cost(j) > was) [L[i], L[j]] = [L[j], L[i]]; }
    if (L.some((x, i) => ids[x] !== last[i])) break; // never the order it had
  }
  return L.map(i => ids[i]);
}
