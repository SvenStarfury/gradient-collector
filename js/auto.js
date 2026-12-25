// Measures a gradient, and from that: auto tags, lookalike groups and name ideas.
import { lch, h2r } from './color.js';
import { bake, graded } from './grade.js';

export const TAGS = ['warm', 'cool', 'warm+cool', 'mono', 'vibrant', 'pastel', 'dark'];
const memo = new Map();
export const key = g => g.interp + g.space + g.stops.map(s => s.p + s.c).join() + (g.grade ? JSON.stringify(g.grade) : '');
// Measures a gradient from 24 graded samples. Cached by content.
export function measure(g) {
  const k = key(g); let m = memo.get(k); if (m) return m;
  const hexes = bake(g, 24).map(s => s.c), P = hexes.map(h => lch(h2r(h))), n = P.length, warmAxis = 50 * Math.PI / 180;
  let sL = 0, sC = 0, maxC = 0, minL = 1, maxL = 0, sx = 0, sy = 0, sw = 0, warm = 0, strong = 0, wC = 0, cC = 0;
  for (const [L, C, hd] of P) {
    const h = hd * Math.PI / 180; sL += L; sC += C; maxC = Math.max(maxC, C); minL = Math.min(minL, L); maxL = Math.max(maxL, L); if (C > .13) strong++;
    if (C <= .025) continue; sx += C * Math.cos(h); sy += C * Math.sin(h); sw += C; const kk = Math.cos(h - warmAxis); warm += C * kk; if (kk > .2) wC += C; else if (kk < -.2) cC += C;
  }
  let hue = Math.atan2(sy, sx) * 180 / Math.PI; if (hue < 0) hue += 360;
  m = { meanL: sL / n, minL, maxL, contrast: maxL - minL, meanC: sC / n, maxC, strong: strong / n, warmth: sw ? warm / sw : 0, warmShare: sw ? wC / sw : 0, coolShare: sw ? cC / sw : 0, unity: sw ? Math.hypot(sx, sy) / sw : 1, hue, chromatic: sw > .02 * n, lch: P,
    look: P.map(([L, C, h]) => [L * .6, C * Math.cos(h * Math.PI / 180) * 2, C * Math.sin(h * Math.PI / 180) * 2]) };
  m.tags = buckets(m);
  if (memo.size > 3000) memo.clear(); memo.set(k, m); return m;
}
function buckets(m) {
  const o = [];
  if (m.maxC > .04) { if (m.warmShare >= .33 && m.coolShare >= .33) o.push('warm+cool'); else if (m.warmth > .15) o.push('warm'); else if (m.warmth < -.15) o.push('cool'); }
  if (m.maxC < .04 || m.unity > .93) o.push('mono');
  if (m.maxC >= .18 || m.strong >= .25) o.push('vibrant');
  if (m.meanL > .8 && m.minL > .6 && m.maxC > .03 && m.maxC < .17) o.push('pastel');
  if (m.meanL < .38) o.push('dark');
  return o;
}

// How different two gradients look: mean distance over 24 samples, color counted over lightness.
export const apart = (a, b) => { const A = measure(a).look, B = measure(b).look; let s = 0; for (let i = 0; i < A.length; i++) s += Math.hypot(A[i][0] - B[i][0], A[i][1] - B[i][1], A[i][2] - B[i][2]); return s / A.length; };

// The same gradient to the eye: 48 samples, none more than two steps of 255 apart. However it was written or blended.
const prints = new Map();
function print(g) {
  const k = key(g); let p = prints.get(k); if (p) return p; const f = graded(g); p = new Uint8Array(144);
  for (let i = 0; i < 48; i++) f(i / 47).forEach((v, j) => p[i * 3 + j] = Math.round(Math.min(1, Math.max(0, v)) * 255));
  if (prints.size > 3000) prints.clear(); prints.set(k, p); return p;
}
export function same(a, b) { const A = print(a), B = print(b); for (let i = 0; i < 144; i++) if (Math.abs(A[i] - B[i]) > 2) return false; return true; }
export const once = list => list.reduce((o, g) => o.some(x => same(x, g)) ? o : [...o, g], []);
// Sets of two or more that look the same. Kept until a gradient changes.
let twin = { key: null, sets: [] };
export function twins(list) {
  const k = list.map(g => g.id + key(g)).join('|'); if (twin.key === k) return twin.sets; const sets = [];
  for (const g of list) { const s = sets.find(x => same(x[0], g)); s ? s.push(g) : sets.push([g]); } twin = { key: k, sets: sets.filter(s => s.length > 1) }; return twin.sets;
}

// Lookalikes: average-linkage clustering. The merge list is kept, so moving the Match slider only replays it.
let tree = { key: null, merges: [] };
function merges(list) {
  const k = list.map(key).join('|'); if (tree.key === k) return tree.merges;
  const n = list.length, d = Array.from({ length: n }, () => new Float32Array(n)), size = Array(n).fill(1), on = Array(n).fill(true), nn = Array(n).fill(-1), out = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d[i][j] = d[j][i] = apart(list[i], list[j]);
  const near = i => { let b = -1; for (let j = 0; j < n; j++) if (j !== i && on[j] && (b < 0 || d[i][j] < d[i][b])) b = j; nn[i] = b; };
  for (let i = 0; i < n; i++) near(i);
  for (let step = 1; step < n; step++) {
    let a = -1; for (let i = 0; i < n; i++) if (on[i] && nn[i] >= 0 && (a < 0 || d[i][nn[i]] < d[a][nn[a]])) a = i;
    const b = nn[a], at = d[a][b]; out.push([at, a, b]); on[b] = false;
    for (let j = 0; j < n; j++) if (on[j] && j !== a) d[a][j] = d[j][a] = (d[a][j] * size[a] + d[b][j] * size[b]) / (size[a] + size[b]);
    size[a] += size[b]; near(a); for (let i = 0; i < n; i++) if (on[i] && i !== a && (nn[i] === a || nn[i] === b)) near(i);
  }
  tree = { key: k, merges: out }; return out;
}
// Groups of gradients closer than `limit`, biggest first, with everything that has no twin in one last group.
export function lookalikes(list, limit) {
  const root = list.map((_, i) => i), top = i => root[i] === i ? i : root[i] = top(root[i]);
  for (const [at, a, b] of merges(list)) if (at <= limit) root[top(b)] = top(a);
  const m = new Map(); list.forEach((g, i) => { const r = top(i); m.set(r, [...(m.get(r) || []), g]); });
  const sets = [...m.values()], solo = sets.filter(x => x.length < 2).flat().sort((a, b) => measure(b).warmth - measure(a).warmth);
  return [...sets.filter(x => x.length > 1).sort((a, b) => b.length - a.length).map(x => ({ list: x, label: describe(x) })), ...(solo.length ? [{ list: solo, label: 'one of a kind', solo: true }] : [])];
}
const colorWord = ([L, C, h]) => C < .035 ? (L > .75 ? 'white' : L < .32 ? 'black' : 'grey') : h > 25 && h < 100 && L < .56 && C < .13 ? 'brown' : ['pink', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'violet', 'pink'][[12, 42, 72, 112, 165, 212, 278, 322, 361].findIndex(x => h < x)];
function describe(list) {
  const most = (lo, hi) => { const n = {}; for (const g of list) { const w = colorWord(measure(g).lch.slice(lo, hi).sort((a, b) => b[1] - a[1])[0]); n[w] = (n[w] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; };
  const a = most(1, 11), b = most(13, 22); return a === b ? a : `${a}, ${b}`;
}

// Three name ideas made from the gradient's own colors. Nothing is ever named by itself.
const FAM = [
  [20, ['Ember', 'Garnet', 'Cinder', 'Poppy', 'Brick']], [50, ['Saffron', 'Apricot', 'Copper', 'Marigold', 'Clay']], [90, ['Honey', 'Citrine', 'Mustard', 'Straw', 'Brass']],
  [125, ['Lime', 'Chartreuse', 'Pear', 'Fern']], [150, ['Moss', 'Jade', 'Pine', 'Sage', 'Basil']], [185, ['Lagoon', 'Teal', 'Spruce', 'Mint']],
  [215, ['Glacier', 'Harbor', 'Cyan', 'Frost']], [255, ['Cobalt', 'Denim', 'Sapphire', 'Ink', 'Tide']], [285, ['Indigo', 'Iris', 'Velvet', 'Midnight']],
  [310, ['Orchid', 'Plum', 'Amethyst', 'Mauve']], [340, ['Fuchsia', 'Peony', 'Magenta', 'Berry']], [365, ['Rose', 'Coral', 'Blush', 'Ruby']],
];
const NEUTRAL = { light: ['Chalk', 'Linen', 'Bone', 'Pearl', 'Paper'], mid: ['Pewter', 'Fog', 'Slate', 'Ash', 'Stone'], dark: ['Graphite', 'Onyx', 'Soot', 'Night', 'Coal'] };
const PLACE = ['Dusk', 'Dawn', 'Hour', 'Haze', 'Tide', 'Field', 'Drift', 'Bloom', 'Static', 'Signal', 'Garden', 'Echo', 'Coast', 'Fade'];
export function ideas(g, roll = 0) {
  let s = [...g.stops.map(x => x.c).join()].reduce((a, c) => (a * 31 + c.charCodeAt()) >>> 0, 7) + roll * 7919;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, pick = a => a[Math.floor(r() * a.length)];
  const word = ([L, C, h]) => pick(C < .035 ? NEUTRAL[L > .75 ? 'light' : L < .35 ? 'dark' : 'mid'] : (FAM.find(([e]) => h < e) || FAM.at(-1))[1]);
  const P = measure(g).lch, strong = [...P].sort((a, b) => b[1] - a[1]), o = new Set();
  for (let i = 0; o.size < 3 && i < 60; i++) {
    const a = word(P[2]), b = word(P[21]), m = word(strong[Math.floor(r() * 6)]);
    o.add([a === b ? `${a} ${pick(PLACE)}` : `${a} to ${b}`, `${m} ${pick(PLACE)}`, `${m} and ${b === m ? a : b}`][(o.size + roll) % 3]);
  }
  return [...o];
}
