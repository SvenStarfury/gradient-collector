// Sampling a gradient from a picture: exact colors at your points, or the key colors along a drawn path.
import { cl, r2h, lab } from './color.js';
import { make } from './io.js';

export const I = { mode: 'points', picks: 5, points: [], path: [], pics: [], at: 0, found: [] };
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
export const pic = () => I.pics[I.at];
export async function open(files) {
  const out = []; for (const f of files) try { const b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)); cv.width = Math.max(3, Math.round(b.width * k)); cv.height = Math.max(3, Math.round(b.height * k)); cx.drawImage(b, 0, 0, cv.width, cv.height); out.push(cx.getImageData(0, 0, cv.width, cv.height)); b.close(); } catch { }
  if (out.length) { stash(); I.at = I.pics.length; I.pics.push(...out); recall(); } return out.length; // joins the pictures that are already open
}
// Each picture keeps its own points and path while Add is open.
const kept = new Map();
const stash = () => { if (pic()) kept.set(pic(), [I.points, I.path]); }, recall = () => { [I.points, I.path] = kept.get(pic()) || [startPoints(), []]; };
export function go(i) { stash(); I.at = i; recall(); }
export function clear() { I.pics = []; I.at = 0; I.points = []; I.path = []; kept.clear(); }

// Where the first points go: on the line along which the picture's color changes most, at the spots where it changes.
function startPoints() {
  const line = bestLine(pic()), N = 60, at = t => [0, 1].map(k => line[0][k] + (line[1][k] - line[0][k]) * t), L = Array.from({ length: N + 1 }, (_, i) => lab(colorAt(at(i / N))));
  const s = keySpots(L, 6, .035); if (s.length < 3) s.splice(1, 0, N / 2); return s.map(i => at(i / N));
}
// Tries a line in every direction, and one from the center out. The best one splits the picture into the bands that differ most in color.
function bestLine(m) {
  const W = 40, w = Math.max(3, Math.min(W, Math.round(W * m.width / m.height))), h = Math.max(3, Math.min(W, Math.round(W * m.height / m.width))), P = [], k = m.height / m.width;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5) / w, v = (y + .5) / h; P.push([u - .5, (v - .5) * k, lab(colorAt([u, v]))]); }
  const score = place => {
    const d = P.map(place), lo = Math.min(...d), hi = Math.max(...d), B = Array.from({ length: 12 }, () => [0, 0, 0, 0]), all = [0, 0, 0];
    P.forEach((p, i) => { const b = B[Math.min(11, Math.floor((d[i] - lo) / (hi - lo) * 12))]; b[3]++; for (let q = 0; q < 3; q++) { b[q] += p[2][q]; all[q] += p[2][q] / P.length; } });
    return B.reduce((s, b) => s + (b[3] ? b[3] * [0, 1, 2].reduce((t, q) => t + (b[q] / b[3] - all[q]) ** 2, 0) : 0), 0);
  };
  let best = score(p => Math.hypot(p[0], p[1])) / 1.15, line = [[.5, .5], k > 1 ? [.5, .96] : [.96, .5]]; // a round one has to win clearly
  for (let a = 0; a < 180; a += 15) {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), v = score(p => p[0] * c + p[1] * s) * (a % 90 ? 1 : 1.05); if (v <= best) continue;
    const r = Math.min(.46 / Math.max(1e-6, Math.abs(c)), .46 * k / Math.max(1e-6, Math.abs(s))), dx = c * r, dy = s * r / k; best = v; line = [[.5 - dx, .5 - dy], [.5 + dx, .5 + dy]];
  }
  return line;
}
// Both ends, then again and again the spot the line between the others misses by the most.
function keySpots(L, max, enough = 0) {
  const N = L.length - 1, at = [0, N];
  while (at.length < max) {
    let worst = enough, w = -1; for (let i = 1; i < N; i++) { if (at.some(p => Math.abs(p - i) < 3)) continue; const b = at.find(p => p > i), a = at[at.indexOf(b) - 1], u = (i - a) / (b - a), e = Math.hypot(...[0, 1, 2].map(k => L[a][k] + (L[b][k] - L[a][k]) * u - L[i][k])); if (e > worst) { worst = e; w = i; } }
    if (w < 0) break; at.push(w); at.sort((a, b) => a - b);
  }
  return at;
}
export const ratio = () => pic().height / pic().width;
// Color at x,y (0 to 1), averaged over 3 by 3 pixels.
export function colorAt([x, y]) {
  const m = pic(), X = cl(Math.round(x * m.width), 1, m.width - 2), Y = cl(Math.round(y * m.height), 1, m.height - 2), s = [0, 0, 0];
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (let k = 0; k < 3; k++) s[k] += m.data[((Y + j) * m.width + X + i) * 4 + k]; return s.map(v => v / 2295);
}
function route(R) {
  const k = ratio(), d = [0]; for (let i = 1; i < R.length; i++) d.push(d[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], (R[i][1] - R[i - 1][1]) * k)); const T = d.at(-1) || 1;
  return { at: t => { let i = 0; while (i < R.length - 2 && d[i + 1] < t * T) i++; const u = cl((t * T - d[i]) / Math.max(1e-6, d[i + 1] - d[i])); return [R[i][0] + (R[i + 1][0] - R[i][0]) * u, R[i][1] + (R[i + 1][1] - R[i][1]) * u]; }, pos: d.map(x => x / T) };
}
export function sample() {
  if (!pic()) return null;
  if (I.mode === 'points') { I.found = I.points; return I.points.length < 2 ? null : make(I.points.map(p => r2h(colorAt(p))), route(I.points).pos); }
  I.found = []; if (I.path.length < 2) return null;
  const N = 60, r = route(I.path), rgb = Array.from({ length: N + 1 }, (_, i) => colorAt(r.at(i / N))), at = keySpots(rgb.map(lab), I.picks);
  I.found = at.map(i => r.at(i / N)); return make(at.map(i => r2h(rgb[i])), at.map(i => i / N));
}
