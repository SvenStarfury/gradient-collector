// Non-destructive grade stack: effects run on top of the picked ramp, each optionally scaled by a curve along the gradient.
import { cl, h2r, r2h, lin, lch, unlab, fitGamut, lchToLab, sampler, sorted, pct } from './color.js';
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
export const live = f => f.on && (FXK[f.k].curve || f.k === 'posterize' || f.v !== 0);
export const gradeActive = g => !!g.grade?.on && g.grade.fx.some(live);

// The grade as (rgb, t) -> rgb. Posterize works on t, so it lives in graded().
export function gradeColor(g) {
  if (!gradeActive(g)) return c => c;
  const ops = g.grade.fx.filter(f => live(f) && f.k !== 'posterize').map(f => ({ ...f, a: f.along ? evaluator(f.along) : null, c: f.curve ? evaluator(f.curve) : null }));
  return (rgb, t) => {
    let [L, C, h] = lch(rgb);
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
const steps = g => { const f = gradeActive(g) && g.grade.fx.find(x => x.k === 'posterize' && live(x)); return f ? Math.round(f.v) : 0; };
// Returns t -> rgb for the graded ramp.
export function graded(g) {
  const base = sampler(g); if (!gradeActive(g)) return base;
  const f = gradeColor(g), n = steps(g);
  return t => { if (n >= 2) t = Math.min(Math.floor(t * n), n - 1) / (n - 1); return f(base(t), t); };
}
export const bake = (g, n) => { const f = graded(g); return Array.from({ length: n }, (_, i) => ({ p: i / (n - 1), c: r2h(f(i / (n - 1))) })); };

// What leaves the app: {interp, space, stops}. Your own stops when nothing or an even grade is on, sampled ones when the grade varies along the ramp.
export function outRamp(g) {
  const own = { interp: g.interp, space: g.space, stops: sorted(g.stops).map(s => ({ p: s.p, c: s.c })) };
  if (!gradeActive(g)) return own;
  const f = graded(g), n = steps(g);
  if (n) return { interp: 'constant', space: g.space, stops: Array.from({ length: n }, (_, i) => ({ p: i / n, c: r2h(f((i + .5) / n)) })) };
  if (g.grade.fx.some(x => live(x) && x.along)) return { interp: 'smooth', space: 'oklab', stops: bake(g, 16) };
  const one = gradeColor(g); return { ...own, stops: own.stops.map(s => ({ p: s.p, c: r2h(one(h2r(s.c), s.p)) })) };
}
export function css(g, dir = '90deg') {
  const o = outRamp(g), S = o.stops, n = S.length;
  if (o.interp === 'constant') return `linear-gradient(${dir}, ${S.map((s, i) => `${s.c} ${pct(i ? s.p : 0)} ${pct(i < n - 1 ? S[i + 1].p : 1)}`).join(', ')})`;
  if (o.interp === 'linear' && !gradeActive(g)) { const sp = o.space === 'oklab' ? ' in oklab' : o.space === 'linear' ? ' in srgb-linear' : ''; return `linear-gradient(${dir}${sp}, ${S.map(s => `${s.c} ${pct(s.p)}`).join(', ')})`; }
  return `linear-gradient(${dir}, ${bake(g, 24).map(s => `${s.c} ${pct(s.p)}`).join(', ')})`;
}
// Blender: one Color Ramp node per gradient. Exact where Blender has the same blend, sampled at 24 points otherwise.
const BLEND = { linear: 'LINEAR', ease: 'EASE', constant: 'CONSTANT', bspline: 'B_SPLINE', cardinal: 'CARDINAL' };
export function blender(list) {
  const row = ({ name, g }) => {
    const o = outRamp(g), exact = o.interp === 'constant' || (!gradeActive(g) && o.space === 'linear' && BLEND[o.interp]), S = exact ? o.stops : bake(g, 24);
    return `    (${JSON.stringify(name)}, "${exact ? BLEND[o.interp] : 'LINEAR'}", [${S.map(s => `(${s.p.toFixed(4)}, (${h2r(s.c).map(v => lin(v).toFixed(5)).join(', ')}, 1.0))`).join(', ')}]),`;
  };
  return `import bpy

# Adds one Color Ramp node per gradient to the active object's material.
ramps = [
${list.map(row).join('\n')}
]
mat = bpy.context.active_object.active_material
mat.use_nodes = True
for i, (name, blend, stops) in enumerate(ramps):
    node = mat.node_tree.nodes.new("ShaderNodeValToRGB")
    node.label = name
    node.location = (0, -260 * i)
    ramp = node.color_ramp
    ramp.color_mode = "RGB"
    ramp.interpolation = blend
    els = ramp.elements
    els[0].position, els[0].color = stops[0]
    els[1].position, els[1].color = stops[-1]
    for p, c in stops[1:-1]:
        els.new(p).color = c
`;
}
