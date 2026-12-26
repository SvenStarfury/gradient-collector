// Non-destructive grade stack: effects run on top of the picked ramp, each optionally scaled by a curve along the gradient.
import { cl, h2r, r2h, lin, lab, lch, unlab, fitGamut, lchToLab, sampler, sorted, pct } from './color.js';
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

// Apply: the same look as plain stops with no grade, {interp, space, stops, close}. Your own stops stay where they are and extra ones
// go in only while the eye could still tell the two apart. `close` is false when `max` stops were not enough for that.
const LOOK = Array.from({ length: 241 }, (_, i) => i / 240);
const seen = (a, b) => Math.min(Math.hypot(...lab(a).map((v, k) => v - lab(b)[k])) / .012, Math.max(...a.map((v, k) => Math.abs(v - b[k]))) * 255 / 3); // over 1 shows: an OKLab step, or 3 of 255 in the darks
function fit(want, interp, space, own, max) {
  const worst = S => { const f = sampler({ interp, space, stops: S }); let e = 0, at = 0; LOOK.forEach((t, i) => { const d = seen(f(t).map(v => cl(v)), want[i]); if (d > e) { e = d; at = i; } }); return [e, at]; };
  let S = sorted(own), [e, at] = worst(S), best = { S, e };
  while (e > 1 && S.length < max && !S.some(s => s.x && s.p === LOOK[at])) { S = sorted([...S, { p: LOOK[at], c: r2h(want[at]), x: true }]); [e, at] = worst(S); if (e < best.e) best = { S, e }; }
  if (best.e <= 1) for (const s of best.S.filter(q => q.x)) { const S = best.S.filter(q => q !== s), [e] = worst(S); if (e <= 1) best = { S, e }; }
  return { interp, space, e: best.e, stops: best.S.map(s => ({ p: +s.p.toFixed(4), c: s.c })) };
}
const look = g => { const f = graded(g); return LOOK.map(t => f(t).map(v => cl(v))); };
// Your own stops as they look graded. Steps get two at each edge, so another blend can draw them.
function shown(g) {
  const own = sorted(g.stops), f = graded(g), one = gradeColor(g), hex = (c, p) => r2h(one(h2r(c), p)); if (g.interp !== 'constant') return own.map(s => ({ p: s.p, c: r2h(f(s.p)) }));
  return own.flatMap((s, i) => [{ p: s.p, c: hex(s.c, s.p) }, ...(own[i + 1] ? [{ p: own[i + 1].p, c: hex(s.c, own[i + 1].p) }] : s.p < 1 ? [{ p: 1, c: hex(s.c, 1) }] : [])]);
}
export function applied(g, max) {
  const n = steps(g), own = sorted(g.stops); max = Math.max(max, own.length);
  if (n) { const f = graded(g), S = Array.from({ length: n }, (_, i) => ({ p: i / n, c: r2h(f((i + .5) / n)) })).filter((s, i, a) => !i || s.c !== a[i - 1].c); if (S.length < 2) S.push({ ...S[0], p: 1 }); return { interp: 'constant', space: g.space, stops: S, close: true }; }
  const one = gradeColor(g), want = look(g), tries = [fit(want, g.interp, g.space, own.map(s => ({ p: s.p, c: r2h(one(h2r(s.c), s.p)) })), max)];
  if (tries[0].e > 1 || tries[0].stops.length > own.length) { // your blend needs help: see if another one gets there with fewer
    const at = shown(g); if (at.length <= max) for (const b of g.interp === 'constant' ? ['linear'] : ['smooth', 'linear']) tries.push(fit(want, b, 'oklab', at, max));
  }
  const { interp, space, stops, e } = tries.sort((a, b) => (a.e > 1) - (b.e > 1) || (a.e > 1 ? a.e - b.e : a.stops.length - b.stops.length))[0]; return { interp, space, stops, close: e <= 1 };
}

// What leaves the app: {interp, space, stops}. Your own stops, or with a grade on what Apply would make of them. The gradient itself
// stays as it is. CSS and Blender draw straight lines between stops, so a grade is fitted to those lines. Cached by content.
const out = new Map(), once = (k, g, make) => { k += JSON.stringify([g.interp, g.space, g.stops, g.grade]); let o = out.get(k); if (!o) { if (out.size > 3000) out.clear(); out.set(k, o = make()); } return o; };
export const outRamp = g => gradeActive(g) ? once('ramp', g, () => applied(g, 16)) : { interp: g.interp, space: g.space, stops: sorted(g.stops).map(s => ({ p: s.p, c: s.c })) };
const lines = (g, space, max) => once(space + max, g, () => fit(look(g), 'linear', space, shown(g), max).stops);
export function css(g, dir = '90deg') {
  const o = outRamp(g), S = o.stops, n = S.length;
  if (o.interp === 'constant') return `linear-gradient(${dir}, ${S.map((s, i) => `${s.c} ${pct(i ? s.p : 0)} ${pct(i < n - 1 ? S[i + 1].p : 1)}`).join(', ')})`;
  if (o.interp === 'linear' && !gradeActive(g)) { const sp = o.space === 'oklab' ? ' in oklab' : o.space === 'linear' ? ' in srgb-linear' : ''; return `linear-gradient(${dir}${sp}, ${S.map(s => `${s.c} ${pct(s.p)}`).join(', ')})`; }
  return `linear-gradient(${dir}, ${(gradeActive(g) ? lines(g, 'srgb', 40) : bake(g, 24)).map(s => `${s.c} ${pct(s.p)}`).join(', ')})`;
}
// Blender: one Color Ramp node per gradient. Exact where Blender has the same blend, straight lines otherwise. It takes at most 32 stops.
const BLEND = { linear: 'LINEAR', ease: 'EASE', constant: 'CONSTANT', bspline: 'B_SPLINE', cardinal: 'CARDINAL' };
export function blender(list) {
  const row = ({ name, g }) => {
    const o = outRamp(g), exact = o.interp === 'constant' || (!gradeActive(g) && o.space === 'linear' && BLEND[o.interp]), S = exact ? o.stops : gradeActive(g) ? lines(g, 'linear', 32) : bake(g, 24);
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
