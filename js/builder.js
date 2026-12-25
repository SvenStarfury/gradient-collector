// The gradient builder: ramp, stops, color picker and grade on one screen.
import { D, S, V, by, all, coll, isArch, no, label, snap, BLENDS } from './store.js';
import { cl, h2r, r2h, lch, unlch, labToLin, lchToLab, gam, hsv, rgbOf, sampler, sorted } from './color.js';
import { FX, newGrade, gradeActive } from './grade.js';
import { evaluator, curveWidget, mk } from './curve.js';
import { apart, ideas, measure } from './auto.js';
import { $, btn, seg, stars, esc, svg, across, loose, put } from './ui.js';

export const MAX = 16;
export const cur = () => by(S.sel);
// Stops from left to right, each with its place in g.stops.
export const order = g => g.stops.map((s, i) => ({ ...s, i })).sort((a, b) => a.p - b.p || a.i - b.i);
export const effect = k => { const g = cur(); g.grade ||= newGrade(); return g.grade.fx.find(f => f.k === k); };
// A new stop goes in the middle of the widest gap.
export function widestGap() { const s = sorted(cur().stops); let gap = 0, at = .5; for (let i = 1; i < s.length; i++) if (s[i].p - s[i - 1].p > gap) { gap = s[i].p - s[i - 1].p; at = (s[i].p + s[i - 1].p) / 2; } return at; }
export function addStop(p) { const g = cur(); if (g.stops.length >= MAX) return false; g.stops.push({ p: +p.toFixed(4), c: r2h(sampler(g)(p)) }); S.stop = g.stops.length - 1; return true; }
export function delStop(i) { const g = cur(); if (g.stops.length < 3) return; const at = order(g).findIndex(s => s.i === i); g.stops.splice(i, 1); S.stop = order(g)[Math.min(at, g.stops.length - 1)].i; }

/* ---- the color of the picked stop, in every mode at once, so hue survives greys and blacks ---- */
const PK = {}, KIND = { L: 'lch', C: 'lch', H: 'lch', h: 'hsv', s: 'hsv', v: 'hsv', r: 'rgb', g: 'rgb', b: 'rgb' };
export const CMAX = .33, SCALE = { L: 1, C: 1, H: 1, h: 360, s: 100, v: 100, r: 255, g: 255, b: 255 };
function read(x, from) {
  const [h, s, v] = hsv(x), [L, C, H] = lch(x); [PK.r, PK.g, PK.b] = x;
  if (from !== 'hsv') { if (s > .004 || PK.h == null) PK.h = h; PK.s = s; PK.v = v; }
  if (from !== 'lch') { PK.L = L; PK.C = C; if (C > .004 || PK.H == null) PK.H = H; }
}
export function sync() {
  const c = cur().stops[S.stop].c, at = S.sel + ':' + S.stop;
  if (PK.at !== at) { PK.h = PK.H = null; PK.at = at; PK.was = c; PK.hex = ''; } if (PK.hex !== c) { read(h2r(c)); PK.hex = c; } return c;
}
export function setColor(o) {
  sync(); Object.assign(PK, o); const kind = KIND[Object.keys(o)[0]], x = (kind === 'lch' ? unlch([PK.L, PK.C, PK.H]) : kind === 'hsv' ? rgbOf(PK.h, PK.s, PK.v) : [PK.r, PK.g, PK.b]).map(v => cl(v));
  PK.hex = cur().stops[S.stop].c = r2h(x); read(x, kind);
}
export const wasColor = () => { sync(); return PK.was; };

// Lightness by chroma at one hue. Colors a screen can't show stay empty.
const fields = new Map(), fc = document.createElement('canvas'), fx = fc.getContext('2d');
function field(h) {
  h = Math.round(h) % 360; if (fields.has(h)) return fields.get(h);
  const w = fc.width = 200, n = fc.height = 150, im = fx.createImageData(w, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < w; x++) { const v = labToLin(lchToLab([1 - y / (n - 1), x / (w - 1) * CMAX, h])), i = (y * w + x) * 4; if (v.every(q => q > -1e-6 && q < 1.0001)) { for (let k = 0; k < 3; k++) im.data[i + k] = Math.round(cl(gam(cl(v[k]))) * 255); im.data[i + 3] = 255; } }
  fx.putImageData(im, 0, 0); const u = `url(${fc.toDataURL()})`; if (fields.size > 80) fields.clear(); fields.set(h, u); return u;
}
const css = (f, dir = '90deg', n = 14) => `linear-gradient(${dir},${Array.from({ length: n + 1 }, (_, i) => r2h(f(i / n))).join()})`;
const HUES = { oklch: css(t => unlch([.72, .13, t * 360]), '180deg', 24), hsv: css(t => rgbOf(t * .9999, 1, 1), '180deg', 12) };
function picker() {
  const c = sync(), ok = V.mode === 'oklch', now = `background:${c}`, whole = (v, k) => Math.round(v * k);
  const rows = {
    oklch: [['L', PK.L, t => unlch([t, PK.C, PK.H]), PK.L.toFixed(3)], ['C', PK.C / CMAX, t => unlch([PK.L, t * CMAX, PK.H]), PK.C.toFixed(3)], ['H', PK.H / 360, t => unlch([PK.L, Math.max(PK.C, .05), t * 360]), Math.round(PK.H)]],
    hsv: [['h', PK.h, t => rgbOf(t * .9999, 1, 1), whole(PK.h, 360)], ['s', PK.s, t => rgbOf(PK.h, t, PK.v), whole(PK.s, 100)], ['v', PK.v, t => rgbOf(PK.h, PK.s, t), whole(PK.v, 100)]],
    rgb: ['r', 'g', 'b'].map((k, i) => [k, PK[k], t => [PK.r, PK.g, PK.b].map((x, j) => j === i ? t : x), whole(PK[k], 255)]),
  }[V.mode];
  return `<div class="row"><span class="sw"><button type="button" data-a="was" style="background:${PK.was}" aria-label="Go back to the color it had" title="Go back to the color it had"></button><b style="${now}"></b></span>${btn('', 'dice', { i: 'dice', l: 'Random color' })}<label class="hx"><span>#</span><input id="hexf" data-h="${S.stop}" value="${c.slice(1)}" maxlength="7" spellcheck="false" aria-label="Hex"></label>${btn('', 'copyhex', { i: 'copy', l: 'Copy hex' })}<span class="grow"></span>${seg([['oklch', 'oklch'], ['hsv', 'hsv'], ['rgb', 'rgb']], V.mode, 'mode', 'Color mode')}</div>
 <div class="pk2"><div class="fw"><div class="sv${ok ? ' okf' : ''}" data-d="sv" style="${ok ? `background-image:${field(PK.H)}` : `background:linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,${r2h(rgbOf(PK.h, 1, 1))})`}"><u style="left:${cl(ok ? PK.C / CMAX : PK.s) * 100}%;top:${(1 - (ok ? PK.L : PK.v)) * 100}%"></u></div><div class="hu" data-d="hue" style="background:${ok ? HUES.oklch : HUES.hsv}"><u style="top:${(ok ? PK.H / 360 : PK.h) * 100}%"></u></div></div>
 <div class="pk">${rows.map(([k, t, f, v]) => `<div class="sr"><div class="tk" data-d="ch:${k}" style="background:${css(f)}"><em>${k.toLowerCase()}</em><u style="left:${cl(t) * 100}%;${now}"></u></div><input id="n${k}" data-n="${k}" value="${v}" inputmode="decimal" aria-label="${k}"></div>`).join('')}<span class="mut">recent</span><div class="rc">${V.recent.slice(0, 12).map(x => `<button type="button" data-a="use:${x.slice(1)}" style="background:${x}" aria-label="Use ${x}"></button>`).join('')}${'<i class="x"></i>'.repeat(Math.max(0, 12 - V.recent.length))}</div></div></div>`;
}

/* ---- grade ---- */
const curveIcon = c => { if (!c) return svg('M3 5h10'); const f = evaluator(c); return svg(Array.from({ length: 13 }, (_, i) => (i ? 'L' : 'M') + (2.5 + i / 12 * 11).toFixed(1) + ' ' + (13.5 - cl(f(i / 12)) * 11).toFixed(1)).join('')); };
function grade(g) {
  const G = g.grade || newGrade(), on = G.on, active = gradeActive(g);
  return `<div class="sech"><button type="button" class="tgl${on ? ' on' : ''}" role="switch" aria-checked="${on}" data-a="gradeon" aria-label="Grade"></button><span class="ttl">grade</span></div>${FX.map(({ k, min, max }) => {
    const f = G.fx.find(x => x.k === k), t = (f.v - min) / (max - min), mid = min < 0, c = k === 'curves' ? f.curve : f.along;
    return `<div class="fx${f.on && on ? '' : ' off'}"><button type="button" class="tgl${f.on ? ' on' : ''}" role="switch" aria-checked="${f.on}" data-a="fxon:${k}" aria-label="${k}"></button><div class="scrub" data-d="fx:${k}" title="Double click to reset"><i style="${mid ? `left:${Math.min(.5, t) * 100}%;width:${Math.abs(t - .5) * 100}%` : `width:${t * 100}%`}"></i><span>${k}</span><b>${k === 'hue' ? Math.round(f.v) + '°' : k === 'posterize' ? Math.round(f.v) : (mid && f.v > 0 ? '+' : '') + f.v.toFixed(2)}</b></div>${k === 'posterize' ? '<span></span>' : btn('', 'curve:' + k, { svg: curveIcon(c), c: curveOf === k ? 'on' : '', l: k === 'curves' ? 'Edit the lightness curve' : 'Strength along the gradient' })}</div>`;
  }).join('')}<div class="row"><button type="button" class="btn" data-d="before" data-a="none"${active || S.before ? '' : ' disabled'}>${svg('M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8zM8 6.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6')}Hold to see before<span class="kbd">B</span></button><span class="grow"></span>${btn('Reset', 'gradereset', { off: !g.grade })}${btn('Apply', 'gradeapply', { c: 'pri', off: !active, l: 'Write the grade into the color stops and set the sliders back to zero' })}</div>`;
}

// The curve editor floats over the builder, outside the redraw, because it owns its canvas.
let curveOf = '', widget = null;
export const curveOpen = () => curveOf;
export function closeCurve() { if (!curveOf) return false; curveOf = ''; $('#curve').hidden = true; $('#curve').innerHTML = ''; widget = null; return true; }
export function openCurve(k, near, redraw) {
  if (curveOf === k) { closeCurve(); return; } closeCurve(); const el = $('#curve'), lines = k === 'curves'; curveOf = k; let fresh = true;
  el.innerHTML = `<div class="row"><span class="ttl">${lines ? 'lightness curve' : k + ' along the gradient'}</span><span class="grow"></span>${lines ? '' : btn('Even', 'curveeven')}${btn('', 'curveclose', { i: 'x', l: 'Close' })}</div><div class="cvw"></div>`; el.hidden = false;
  const r = near.getBoundingClientRect(), w = 320; el.style.left = Math.max(8, r.right - w) + 'px'; el.style.top = Math.max(8, Math.min(innerHeight - 300, r.bottom + 6)) + 'px';
  const f = () => effect(k), get = () => (lines ? f().curve : f().along) || mk('flat');
  widget = curveWidget($('.cvw', el), { label: lines ? 'Lightness curve' : 'Strength', get, set(c, final) { if (fresh) { snap(); fresh = false; } const x = f(); if (lines) x.curve = c; else x.along = c; x.on = true; if (final) fresh = true; redraw(); }, paint(ctx, w2, h, pad) { if (lines) return; const s = sampler(cur()), fill = ctx.createLinearGradient(pad, 0, w2 - pad, 0); for (let i = 0; i <= 24; i++) fill.addColorStop(i / 24, r2h(s(i / 24))); ctx.globalAlpha = .35; ctx.fillStyle = fill; ctx.fillRect(pad, pad, w2 - 2 * pad, h - 2 * pad); ctx.globalAlpha = 1; } });
}
export const redrawCurve = () => widget?.draw();

/* ---- the screen ---- */
export function builder() {
  const g = cur(), s = order(g), active = gradeActive(g), near = V.strip === 'near';
  const film = near ? all().filter(x => x.id !== g.id && !isArch(x.id)).map(x => [apart(x, g), x.id]).sort((a, b) => a[0] - b[0]).slice(0, 12) : S.line.map(id => [0, id]);
  const hint = !film.length ? '' : !near ? 'Click one to build on it' : film[0][0] < .07 ? 'The first one is nearly the same as this' : 'Is it different enough to keep?';
  return `<div class="bd"><div class="pane hd">
 <div class="row">${btn('Done', 'scene:catalog', { i: 'back', k: 'Q' })}<input id="nm" class="in name" value="${esc(g.name)}" placeholder="${no(g)}" aria-label="Name" maxlength="60"><span class="mut">ideas</span><span class="chips">${ideas(g, S.roll).map(x => `<button type="button" class="chip auto" data-a="name:${x}">${x}</button>`).join('')}</span>${btn('', 'roll', { i: 'dice', l: 'Three more names' })}<span class="grow"></span>${stars(g.id)}${btn(coll().ids.includes(g.id) ? 'Take out' : 'Collect', 'collect', { k: 'Space' })}${btn('Duplicate', 'dup', { i: 'copy' })}${btn('Revert', 'revert', { off: JSON.stringify(g) === S.rev, l: 'Back to how it was when you opened it' })}</div>
 <div class="rw${active ? ' two' : ''}"><div class="ramp" data-d="ramp" style="${loose('ramp', { ...g, grade: undefined }, true)}">${g.stops.map((x, k) => `<button type="button" class="${k === S.stop ? 'on' : ''}" data-d="stop:${k}" data-a="none" style="left:${cl(x.p, .005, .995) * 100}%;background:${x.c}" aria-label="Color stop ${x.c} at ${Math.round(x.p * 100)} percent"></button>`).join('')}</div>${active ? `<div class="res" style="${S.before ? loose('ramp', { ...g, grade: undefined }, true) : across(g.id)}"><span class="plate">${S.before ? 'before the grade' : 'with the grade'}</span></div>` : ''}</div>
 <div class="row">${btn('Add stop', 'addstop', { i: 'plus', k: 'G', off: g.stops.length >= MAX })}${btn('Flip', 'flip', { i: 'flip', k: 'V' })}${btn('Space evenly', 'even', { i: 'even' })}<span class="vr"></span><span class="mut">blend</span>${seg(BLENDS, g.interp, 'blend', 'Blend')}<span class="mut">mix in</span>${seg([['oklab', 'oklab'], ['srgb', 'srgb'], ['linear', 'linear light']], g.space, 'space', 'Mix in')}<span class="grow"></span><span class="chips end">${g.tags.map(t => `<button type="button" class="chip" data-a="untag:${esc(t)}" title="Remove this tag">${esc(t)} ×</button>`).join('')}${measure(g).tags.map(t => `<span class="chip auto">${t}</span>`).join('')}</span><input id="tagi" class="in" placeholder="add tag" aria-label="Add a tag" maxlength="30" style="width:74px;flex:none"></div></div>
 <div class="cols"><section class="pane scr"><div class="sech"><span class="ttl">stops</span><span class="cnt">${s.length}</span></div><div class="sl2">${s.map(x => `<div class="so${x.i === S.stop ? ' on' : ''}" data-a="stop:${x.i}"><i style="background:${x.c}"></i><input id="hx${x.i}" data-h="${x.i}" value="${x.c}" maxlength="7" spellcheck="false" aria-label="Color of this stop"><div class="scrub" data-d="pos:${x.i}"><i style="width:${x.p * 100}%"></i><span>at</span><b>${(x.p * 100).toFixed(1)}%</b></div>${btn('', `delstop:${x.i}`, { i: 'x', l: 'Remove this stop', off: s.length < 3 })}</div>`).join('')}</div></section>
 <section class="pane scr"><div class="sech"><span class="ttl">color</span></div>${picker()}</section>
 <section class="pane scr">${grade(g)}</section></div>
 <div class="pane strip"><div class="row">${seg([['coll', esc(coll().name)], ['near', 'closest in the catalog']], V.strip, 'strip', 'Strip')}<span class="mut">${hint}</span></div><div class="film">${film.map(([, id]) => `<button type="button" class="${id === g.id ? 'on' : ''}" data-a="edit:${id}" style="${across(id)}" title="${esc(label(by(id)))}" aria-label="Build on ${esc(label(by(id)))}"></button>`).join('') || '<span class="mut">Nothing here yet</span>'}</div></div></div>`;
}
