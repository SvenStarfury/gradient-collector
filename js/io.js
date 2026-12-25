// In: CSS gradients, color codes, Coolors links, JSON and backups. Out: JSON, CSS, hex and Blender.
import { cl, r2h } from './color.js';
import { css, outRamp, blender } from './grade.js';
import { once } from './auto.js';
import { BLENDS, D, by, label } from './store.js';

const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
// Any CSS color to #RRGGBB. Transparency is dropped.
export function toHex(s) {
  s = String(s ?? '').trim(); if (!s || !CSS.supports('color', s) || /^(inherit|initial|unset|revert.*|currentcolor|transparent)$/i.test(s)) return null;
  px.clearRect(0, 0, 1, 1); px.fillStyle = s; px.globalAlpha = 1; px.fillRect(0, 0, 1, 1); const d = px.getImageData(0, 0, 1, 1).data; return d[3] ? r2h([d[0] / 255, d[1] / 255, d[2] / 255]) : null;
}
// Fills in missing positions the way CSS does.
function spread(p) {
  const n = p.length; p[0] ??= 0; p[n - 1] ??= 1;
  for (let i = 1; i < n - 1; i++) if (p[i] == null) { let j = i; while (p[j] == null) j++; const a = p[i - 1], b = p[j]; for (let k = i; k < j; k++) p[k] = a + (b - a) * (k - i + 1) / (j - i + 1); }
  for (let i = 1; i < n; i++) p[i] = Math.max(p[i], p[i - 1]); return p.map(x => cl(x));
}
export const make = (colors, pos, extra = {}) => { const p = pos ? spread([...pos]) : colors.map((_, i) => i / (colors.length - 1)); return { name: '', tags: [], stops: colors.map((c, i) => ({ p: +p[i].toFixed(4), c })), interp: 'smooth', space: 'oklab', ...extra }; };
const blendIn = v => (BLENDS.find(([k, t]) => k === v || t === v) || BLENDS[0])[0];

function fromJSON(t) {
  let j; try { j = JSON.parse(t); } catch { return []; }
  const list = Array.isArray(j) ? j : j?.gradients || [j], o = [];
  const flat = (Array.isArray(j) ? j.map(x => x?.hex) : Object.values(j || {})).map(v => typeof v === 'string' && /^#?[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v) ? '#' + v.replace('#', '').slice(0, 6).toUpperCase() : null); // named colors, as Coolors copies them
  if (flat.length > 1 && flat.every(Boolean)) return [make(flat.slice(0, 16), null, { from: 'JSON' })];
  for (const g of list) {
    const s = g?.stops || g?.colors; if (!Array.isArray(s)) continue;
    const c = [], p = []; for (const x of s) { const v = String(x?.color || x?.c || x), k = toHex(/^#[0-9a-f]{8}$/i.test(v) ? v.slice(0, 7) : v); if (k) { c.push(k); p.push(typeof (x?.pos ?? x?.p) === 'number' ? x.pos ?? x.p : null); } }
    if (c.length > 1) o.push(make(c, p, { name: String(g.name || '').slice(0, 60), tags: Array.isArray(g.tags) ? g.tags.map(String) : [], interp: blendIn(g.blend ?? g.interp), space: g.mix || g.space || 'oklab', from: 'JSON' }));
  }
  return o;
}
function fromCSS(t) {
  const o = [];
  for (const m of t.matchAll(/(?:linear|radial|conic)-gradient\(/gi)) {
    let i = m.index + m[0].length, depth = 1, part = ''; const args = [];
    for (; i < t.length; i++) { const h = t[i]; if (h === '(') depth++; if (h === ')' && !--depth) break; if (h === ',' && depth === 1) { args.push(part); part = ''; } else part += h; } args.push(part);
    const c = [], p = [];
    for (const a of args) {
      const at = [...a.matchAll(/(-?[\d.]+)%(?![^()]*\))/g)].map(q => q[1] / 100), k = toHex(a.replace(/\s-?[\d.]+(%|deg|turn|rad|px|r?em)(?![^()]*\))/g, ''));
      if (!k) continue; if (!at.length) { c.push(k); p.push(null); } else at.forEach(v => { c.push(k); p.push(v); });
    }
    if (c.length > 1) o.push(make(c, p, { interp: 'linear', space: /\bin oklab\b/i.test(args[0]) ? 'oklab' : /\bin srgb-linear\b/i.test(args[0]) ? 'linear' : 'srgb', from: 'CSS' }));
  }
  return o;
}
// Finds every gradient in a piece of text. Each result says what it came `from`. The same gradient written twice, as with
// -webkit- copies or one Coolors gradient in ten directions, counts once.
export const parse = t => once(find(t));
function find(t) {
  t = String(t || '').trim(); if (!t) return []; let o = /^[[{]/.test(t) ? fromJSON(t) : []; if (!o.length) o = fromCSS(t); if (o.length) return o;
  o = [...t.matchAll(/coolors\.co\/(?:[a-z]+\/)*([0-9a-f]{6}(?:-[0-9a-f]{6})+)/gi)].map(m => make(m[1].split('-').map(x => '#' + x.toUpperCase()), null, { from: 'a Coolors link' })); if (o.length) return o;
  const main = [...t.matchAll(/\bDEFAULT\b["']?\s*:\s*["']#?([0-9a-f]{6})/gi)].map(m => '#' + m[1].toUpperCase()); if (main.length > 1) return [make(main.slice(0, 16), null, { from: 'a Tailwind palette' })]; // its main colors, not every shade
  // Codes may have a transparency part (#rgba, #rrggbbaa), which is dropped. Bare codes count only when nothing has a #.
  const marked = /#[0-9a-f]{3,8}\b/i.test(t), code = marked ? /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi : /\b([0-9a-f]{6})\b/gi;
  const rows = t.split('\n').map(l => [...l.matchAll(code)].map(m => toHex('#' + (m[1].length < 5 ? m[1].slice(0, 3) : m[1].slice(0, 6)))));
  return (rows.some(r => r.length > 1) ? rows.filter(r => r.length > 1) : [rows.flat()]).filter(c => c.length > 1).map(c => make(c.slice(0, 16), null, { from: 'color codes' }));
}

/* ---- out ---- */
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'gradient';
export const FORMATS = {
  json: { ext: 'json', note: 'Names, blend, colors and positions, in your order', out: ids => '[\n' + ids.map(id => { const g = by(id), r = outRamp(g), blend = BLENDS.find(([k]) => k === r.interp)[1]; return `  { "name": ${JSON.stringify(label(g))}, "blend": "${blend}",${r.space === 'oklab' ? '' : ` "mix": "${r.space}",`}\n    "stops": [${r.stops.map(s => `{ "pos": ${+s.p.toFixed(4)}, "color": "${s.c}" }`).join(', ')}] }`; }).join(',\n') + '\n]' },
  css: { ext: 'css', note: 'One variable each', out: ids => ':root {\n' + ids.map(id => `  --${slug(label(by(id)))}: ${css(by(id))};`).join('\n') + '\n}' },
  hex: { ext: 'txt', note: 'Colors only', out: ids => ids.map(id => `${label(by(id))}: ${outRamp(by(id)).stops.map(s => s.c).join(' ')}`).join('\n') },
  blender: { ext: 'py', note: 'Adds one Color Ramp node each', out: ids => blender(ids.map(id => ({ name: label(by(id)), g: by(id) }))) },
};
export const fileName = (name, fmt) => `${slug(name)}.${FORMATS[fmt].ext}`;
export const backupText = () => JSON.stringify({ app: 'gradient-collector', saved: new Date().toISOString(), library: D });
export function backupIn(t) { try { const j = JSON.parse(t); return j?.app === 'gradient-collector' && j.library ? j.library : null; } catch { return null; } }
export function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
