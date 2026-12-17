// Non-destructive grade stack: effects run on top of the picked ramp, each optionally scaled by a curve along the gradient.
import { cl, h2r, r2h, lin, lch, lab, unlab, fitGamut, lchToLab, sampler, sorted, pct } from './color.js';
import { evaluator, mk } from './curve.js';

export const FX = [
  { k: 'hue', label: 'hue', min: -180, max: 180, step: 1, unit: '°' },
  { k: 'saturation', label: 'saturation', min: -1, max: 1, step: .01 },
  { k: 'vibrance', label: 'vibrance', min: -1, max: 1, step: .01 },
  { k: 'lightness', label: 'lightness', min: -1, max: 1, step: .01 },
  { k: 'contrast', label: 'contrast', min: -1, max: 1, step: .01 },
  { k: 'temperature', label: 'temperature', min: -1, max: 1, step: .01 },
  { k: 'curves', label: 'curves', min: 0, max: 1, step: .01, def: 1, curve: true },
  { k: 'posterize', label: 'posterize', min: 2, max: 16, step: 1, def: 5, noAlong: true },
];
export const FXK = Object.fromEntries(FX.map(f => [f.k, f]));
export const newGrade = () => ({ on: true, fx: FX.map(f => ({ k: f.k, on: false, v: f.def ?? 0, along: null, ...(f.curve ? { curve: mk('linear') } : {}) })) });
export function normGrade(g) {
  const base = newGrade(); if (!g || !Array.isArray(g.fx)) return base;
  base.on = g.on !== false; base.fx = base.fx.map(d => ({ ...d, ...(g.fx.find(x => x.k === d.k) || {}) })); return base;
}
const live = f => f.on && (FXK[f.k].curve || f.k === 'posterize' || f.v !== 0);
export const gradeActive = g => !!g.grade?.on && g.grade.fx.some(live);

// Returns t -> rgb for the graded ramp.
export function graded(g) {
  const base = sampler(g); if (!gradeActive(g)) return base;
  const fx = g.grade.fx.filter(live).map(f => ({ ...f, a: f.along ? evaluator(f.along) : null, c: f.curve ? evaluator(f.curve) : null }));
  const post = fx.find(f => f.k === 'posterize'), steps = post ? Math.round(post.v) : 0;
  const ops = fx.filter(f => f.k !== 'posterize');
  return t => {
    if (steps >= 2) t = Math.min(Math.floor(t * steps), steps - 1) / (steps - 1);
    let [L, C, h] = lch(base(t));
    for (const f of ops) {
      const k = f.a ? f.a(t) : 1, a = f.v * k;
      if (f.k === 'hue') h = (h + a + 360) % 360;
      else if (f.k === 'saturation') C *= Math.max(0, 1 + a);
      else if (f.k === 'vibrance') C *= Math.max(0, 1 + a * (1 - cl(C / .25)));
      else if (f.k === 'lightness') L = cl(L + a * .5);
      else if (f.k === 'contrast') L = cl(.5 + (L - .5) * (1 + a));
      else if (f.k === 'temperature') { const [l, x, y] = lchToLab([L, C, h]), nx = x + a * .015, ny = y + a * .06; L = l; C = Math.hypot(nx, ny); h = (Math.atan2(ny, nx) * 180 / Math.PI + 360) % 360; }
      else if (f.k === 'curves') L = cl(L + (cl(f.c(L)) - L) * a);
    }
    return unlab(lchToLab(fitGamut([L, C, h])));
  };
}

export function bake(g, n) { const f = graded(g); return Array.from({ length: n }, (_, i) => ({ p: i / (n - 1), c: r2h(f(i / (n - 1))) })); }
// The stops that leave the app: exact stops when nothing is graded, graded stops when the grade is uniform, baked otherwise.
export function outStops(g) {
  if (!gradeActive(g)) return sorted(g.stops).map(s => ({ p: s.p, c: s.c }));
  const fx = g.grade.fx.filter(live), post = fx.find(f => f.k === 'posterize');
  if (post) { const n = Math.round(post.v), f = graded(g), o = []; for (let i = 0; i < n; i++) { const c = r2h(f(i / n + 1e-6)); o.push({ p: i / n, c }, { p: (i + 1) / n, c }); } return o; }
  if (!fx.some(f => f.along) && g.interp === 'linear') { const f = graded(g); return sorted(g.stops).map(s => ({ p: s.p, c: r2h(f(s.p)) })); }
  return bake(g, 16);
}
export const OKCSS = typeof CSS !== 'undefined' && CSS.supports('background', 'linear-gradient(in oklab,red,blue)');
export function css(g, dir = '90deg') {
  const S = sorted(g.stops), n = S.length;
  if (!gradeActive(g)) {
    if (g.interp === 'constant') return `linear-gradient(${dir}, ${S.map((s, i) => `${s.c} ${pct(i ? s.p : 0)} ${pct(i < n - 1 ? S[i + 1].p : 1)}`).join(', ')})`;
    if (g.interp === 'linear' && (OKCSS || g.space === 'srgb')) { const sp = g.space === 'oklab' ? ' in oklab' : g.space === 'linear' ? ' in srgb-linear' : ''; return `linear-gradient(${dir}${sp}, ${S.map(s => `${s.c} ${pct(s.p)}`).join(', ')})`; }
  }
  const post = g.grade?.on && g.grade.fx.find(f => f.k === 'posterize' && f.on);
  if (post) { const st = outStops(g); return `linear-gradient(${dir}, ${st.map(s => `${s.c} ${pct(s.p)}`).join(', ')})`; }
  return `linear-gradient(${dir}, ${bake(g, 24).map(s => `${s.c} ${pct(s.p)}`).join(', ')})`;
}
export function py(g) {
  const exact = !gradeActive(g) && (g.interp === 'constant' || g.space === 'linear'), S = exact ? sorted(g.stops) : bake(g, 24), nm = (g.name || 'Gradient').replace(/[^\w .-]/g, '');
  const M = { linear: 'LINEAR', ease: 'EASE', constant: 'CONSTANT', bspline: 'B_SPLINE', cardinal: 'CARDINAL' };
  return `import bpy

# ${nm}: adds a Color Ramp node to the active object's material.
${exact ? '' : '# Baked to 24 stops so Blender matches the blend shown here.\n'}stops = [
${S.map(s => `    (${s.p.toFixed(4)}, (${h2r(s.c).map(v => lin(v).toFixed(5)).join(', ')}, 1.0)),`).join('\n')}
]
mat = bpy.context.active_object.active_material
mat.use_nodes = True
node = mat.node_tree.nodes.new("ShaderNodeValToRGB")
node.label = "${nm}"
ramp = node.color_ramp
ramp.interpolation = "${exact ? M[g.interp] : 'LINEAR'}"
ramp.color_mode = "RGB"
els = ramp.elements
els[0].position, els[0].color = stops[0]
els[1].position, els[1].color = stops[-1]
for p, c in stops[1:-1]:
    els.new(p).color = c
`;
}
// HexLab handoff: {name, tags, stops:[{pos, color:#RRGGBBAA}]}
export const hexlab = (g, tags) => ({ name: g.name || 'Untitled', tags, stops: outStops(g).map(s => ({ pos: +s.p.toFixed(4), color: s.c.toLowerCase() + 'ff' })), source: 'gradient-collector' });
export const labOf = hex => lab(h2r(hex));
