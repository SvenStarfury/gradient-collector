// Hue: the names and colors of the 24 parts of the circle, a gradient's strongest color, and the order a collection shows in.
import { V, by, coll } from './store.js';
import { graded } from './grade.js';
import { lch, r2h, unlch } from './color.js';
import { key } from './auto.js';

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

// The collection as it shows and exports. By hue is only a view: `ids` keeps your own order and is never sorted.
export const byHue = () => V.order === 'hue';
export function lined() {
  const L = coll().ids; if (!byHue()) return [...L]; const h = new Map(L.map(id => { const x = strongest(by(id)); return [id, x < 0 ? 999 : x]; }));
  return [...L].sort((a, b) => h.get(a) - h.get(b));
}
