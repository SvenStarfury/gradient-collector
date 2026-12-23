// Color math: sRGB, linear RGB, OKLab, OKLCH and HSV, plus the ramp sampler.
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const h2r = h => { let s = String(h).replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); s = s.slice(0, 6); const n = parseInt(s, 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export const r2h = c => '#' + c.map(x => Math.round(cl(x) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
export const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
export const gam = c => c <= .0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - .055;

// linear RGB <-> OKLab
function linToLab([r, g, b]) {
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
export function labToLin([L, A, B]) {
  const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
export const lab = rgb => linToLab(rgb.map(lin));
export const unlab = L => labToLin(L).map(gam);
export const lch = rgb => { const [L, a, b] = lab(rgb); let h = Math.atan2(b, a) * 180 / Math.PI; if (h < 0) h += 360; return [L, Math.hypot(a, b), h]; };
export const lchToLab = ([L, C, h]) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)];
export const inGamut = L => labToLin(L).every(v => v >= -1e-4 && v <= 1.0001);
// keeps lightness and hue, lowers chroma until the color fits in sRGB
export function fitGamut([L, C, h]) {
  L = cl(L); if (inGamut(lchToLab([L, C, h]))) return [L, C, h];
  let lo = 0, hi = C; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inGamut(lchToLab([L, m, h]))) lo = m; else hi = m; } return [L, lo, h];
}
export const unlch = c => unlab(lchToLab(fitGamut(c)));

export function hsv([r, g, b]) { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0; if (d) { h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; if (h < 0) h += 1; } return [h, M ? d / M : 0, M]; }
export function rgbOf(h, s, v) { const f = n => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; }

export const TO = { srgb: c => c, linear: c => c.map(lin), oklab: lab }, FROM = { srgb: c => c, linear: c => c.map(gam), oklab: unlab };
export const sorted = s => [...s].sort((a, b) => a.p - b.p);

// Monotone cubic tangents (Fritsch-Carlson): passes through every stop with no corner and no overshoot. Same curve as HexLab's Smooth.
function tangents(x, y) {
  const n = x.length, d = [], m = Array(n).fill(0); for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / Math.max(1e-6, x[i + 1] - x[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return m;
}

// Base ramp sampler: t in 0..1 -> rgb. Smooth, plus Blender's ramp modes.
export function sampler(g) {
  const S = sorted(g.stops), V = S.map(s => TO[g.space](h2r(s.c))), n = S.length;
  const T = g.interp === 'smooth' ? [0, 1, 2].map(k => tangents(S.map(s => s.p), V.map(v => v[k]))) : null;
  return t => {
    if (t <= S[0].p) return h2r(S[0].c); if (t >= S[n - 1].p) return h2r(S[n - 1].c);
    let i = 0; while (i < n - 2 && t >= S[i + 1].p) i++;
    const d = S[i + 1].p - S[i].p, u = d > 0 ? (t - S[i].p) / d : 0; if (g.interp === 'constant') return h2r(S[i].c);
    if (T) {
      const u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = (u3 - 2 * u2 + u) * d, c = 3 * u2 - 2 * u3, e = (u3 - u2) * d;
      return FROM[g.space]([0, 1, 2].map(k => a * V[i][k] + b * T[k][i] + c * V[i + 1][k] + e * T[k][i + 1])).map(v => cl(v));
    }
    const P = k => V[cl(k, 0, n - 1)], p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); let w; const u2 = u * u, u3 = u2 * u;
    if (g.interp === 'linear' || g.interp === 'ease') { const e = g.interp === 'ease' ? u2 * (3 - 2 * u) : u; w = [0, 1 - e, e, 0]; }
    else if (g.interp === 'cardinal') w = [(-u3 + 2 * u2 - u) / 2, (3 * u3 - 5 * u2 + 2) / 2, (-3 * u3 + 4 * u2 + u) / 2, (u3 - u2) / 2];
    else w = [(1 - u) ** 3 / 6, (3 * u3 - 6 * u2 + 4) / 6, (-3 * u3 + 3 * u2 + 3 * u + 1) / 6, u3 / 6];
    return FROM[g.space]([0, 1, 2].map(j => w[0] * p0[j] + w[1] * p1[j] + w[2] * p2[j] + w[3] * p3[j]));
  };
}
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const pct = p => (+(p * 100).toFixed(1)) + '%';
export const okHex = v => { v = String(v).trim(); if (!v.startsWith('#')) v = '#' + v; return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? r2h(h2r(v)) : null; };
