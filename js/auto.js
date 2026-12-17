// Auto tags (color buckets), auto names and the measures used for sorting and "more like this".
import { lch, h2r, dist } from './color.js';
import { bake } from './grade.js';

export const BUCKETS = [
  { id: 'warm', label: 'warm', hint: 'Reds, oranges and yellows lead' },
  { id: 'cool', label: 'cool', hint: 'Blues, greens and violets lead' },
  { id: 'split', label: 'warm+cool', hint: 'Warm and cool colors in real contrast' },
  { id: 'monochrome', label: 'mono', hint: 'One hue, or almost no color' },
  { id: 'vibrant', label: 'vibrant', hint: 'Strong, saturated color' },
  { id: 'pastel', label: 'pastel', hint: 'Light, soft color' },
  { id: 'dark', label: 'dark', hint: 'Mostly deep tones' },
];
const memo = new Map();
const key = g => g.interp + g.space + g.stops.map(s => s.p + s.c).join() + JSON.stringify(g.grade || '');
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
  m = { meanL: sL / n, minL, maxL, contrast: maxL - minL, meanC: sC / n, maxC, strong: strong / n, warmth: sw ? warm / sw : 0, warmShare: sw ? wC / sw : 0, coolShare: sw ? cC / sw : 0, unity: sw ? Math.hypot(sx, sy) / sw : 1, hue, chromatic: sw > .02 * n, vec: P.filter((_, i) => i % 3 === 0).map(([L, C, h]) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)]), lch: P };
  if (memo.size > 3000) memo.clear(); memo.set(k, m); return m;
}
export function buckets(g) {
  const m = measure(g), o = [];
  if (m.maxC > .04) { if (m.warmShare >= .33 && m.coolShare >= .33) o.push('split'); else if (m.warmth > .15) o.push('warm'); else if (m.warmth < -.15) o.push('cool'); }
  if (m.maxC < .04 || m.unity > .93) o.push('monochrome');
  if (m.maxC >= .18 || m.strong >= .25) o.push('vibrant');
  if (m.meanL > .8 && m.minL > .6 && m.maxC > .03 && m.maxC < .17) o.push('pastel');
  if (m.meanL < .38) o.push('dark');
  return o;
}
// perceptual distance between two gradients (mean OKLab distance over 8 samples)
export const likeness = (a, b) => { const A = measure(a).vec, B = measure(b).vec; let s = 0; for (let i = 0; i < A.length; i++) s += dist(A[i], B[i]); return s / A.length; };

// seeded random
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const FAM = [
  [20, ['Ember', 'Garnet', 'Cinder', 'Poppy', 'Brick']], [50, ['Saffron', 'Apricot', 'Copper', 'Marigold', 'Clay']], [90, ['Honey', 'Citrine', 'Mustard', 'Straw', 'Brass']],
  [125, ['Lime', 'Chartreuse', 'Pear', 'Fern']], [150, ['Moss', 'Jade', 'Pine', 'Sage', 'Basil']], [185, ['Lagoon', 'Teal', 'Spruce', 'Mint']],
  [215, ['Glacier', 'Harbor', 'Cyan', 'Frost']], [255, ['Cobalt', 'Denim', 'Sapphire', 'Ink', 'Tide']], [285, ['Indigo', 'Iris', 'Velvet', 'Midnight']],
  [310, ['Orchid', 'Plum', 'Amethyst', 'Mauve']], [340, ['Fuchsia', 'Peony', 'Magenta', 'Berry']], [365, ['Rose', 'Coral', 'Blush', 'Ruby']],
];
const NEUTRAL = { light: ['Chalk', 'Linen', 'Bone', 'Pearl', 'Paper'], mid: ['Pewter', 'Fog', 'Slate', 'Ash', 'Stone'], dark: ['Graphite', 'Onyx', 'Soot', 'Night', 'Coal'] };
const PLACE = ['Dusk', 'Dawn', 'Hour', 'Haze', 'Tide', 'Field', 'Drift', 'Bloom', 'Static', 'Signal', 'Garden', 'Ridge', 'Echo', 'Coast', 'Fade'];
const word = ([L, C, h], r) => { if (C < .035) return pick(r, L > .75 ? NEUTRAL.light : L < .35 ? NEUTRAL.dark : NEUTRAL.mid); const f = FAM.find(([e]) => h < e) || FAM[FAM.length - 1]; return pick(r, f[1]); };
const adj = (m, r) => pick(r, m.meanL < .38 ? ['Deep', 'Nocturne', 'Smoked', 'Low'] : m.meanL > .8 ? ['Pale', 'Soft', 'Washed', 'Airy'] : m.maxC > .18 ? ['Electric', 'Neon', 'Loud', 'Vivid'] : m.meanC < .05 ? ['Dusty', 'Muted', 'Quiet', 'Faded'] : ['Warm', 'Late', 'Velvet', 'Golden', 'Still']);
export function autoName(g, seed = 1) {
  const m = measure(g), r = rng(seed * 7919 + 13), P = m.lch, a = word(P[0], r), b = word(P[P.length - 1], r), mid = word(P[12], r);
  const forms = [() => `${adj(m, r)} ${mid}`, () => `${a} ${pick(r, PLACE)}`, () => a === b ? `${a} ${pick(r, PLACE)}` : `${a} to ${b}`, () => `${mid} ${pick(r, PLACE)}`, () => `${adj(m, r)} ${pick(r, PLACE)}`];
  return pick(r, forms)();
}
const MOOD = { warm: ['sunset', 'fire', 'autumn', 'desert', 'cozy'], cool: ['ocean', 'winter', 'night', 'calm', 'ice'], split: ['retro', 'sunset', 'neon', 'tropical'], monochrome: ['minimal', 'tonal', 'editorial'], vibrant: ['bold', 'pop', 'neon', 'candy'], pastel: ['soft', 'dreamy', 'spring', 'sorbet'], dark: ['moody', 'night', 'cinematic', 'noir'] };
// buckets plus one or two seeded mood words
export function autoTags(g, seed = 1) {
  const b = buckets(g), r = rng(seed * 104729 + 7), pool = [...new Set(b.flatMap(x => MOOD[x] || []))], o = [];
  if (pool.length) { o.push(pick(r, pool)); if (seed > 1 || r() > .5) { const w = pick(r, pool); if (!o.includes(w)) o.push(w); } }
  return [...b.map(x => BUCKETS.find(y => y.id === x).label), ...o];
}
