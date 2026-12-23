// Sampling a gradient from a picture: exact colors at your points, or the key colors along a drawn path.
import { cl, r2h, lab } from './color.js';
import { make } from './io.js';

export const I = { mode: 'points', picks: 5, points: [], path: [], pics: [], at: 0, found: [] };
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
export const pic = () => I.pics[I.at];
export async function open(files) {
  const out = []; for (const f of files) try { const b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)); cv.width = Math.max(3, Math.round(b.width * k)); cv.height = Math.max(3, Math.round(b.height * k)); cx.drawImage(b, 0, 0, cv.width, cv.height); out.push(cx.getImageData(0, 0, cv.width, cv.height)); b.close(); } catch { }
  if (out.length) { I.pics = out; go(0); } return out.length;
}
// A straight line across the middle to start from.
export function go(i) { I.at = i; I.points = [[.1, .5], [.5, .5], [.9, .5]]; I.path = []; }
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
  // Start with both ends, then keep adding the spot the current stops miss by the most.
  const N = 60, r = route(I.path), rgb = Array.from({ length: N + 1 }, (_, i) => colorAt(r.at(i / N))), L = rgb.map(lab), at = [0, N];
  while (at.length < I.picks) {
    let worst = 0, w = -1; for (let i = 1; i < N; i++) { if (at.some(p => Math.abs(p - i) < 3)) continue; const b = at.find(p => p > i), a = at[at.indexOf(b) - 1], u = (i - a) / (b - a), e = Math.hypot(...[0, 1, 2].map(k => L[a][k] + (L[b][k] - L[a][k]) * u - L[i][k])); if (e > worst) { worst = e; w = i; } }
    if (w < 0) break; at.push(w); at.sort((a, b) => a - b);
  }
  I.found = at.map(i => r.at(i / N)); return make(at.map(i => r2h(rgb[i])), at.map(i => i / N));
}
