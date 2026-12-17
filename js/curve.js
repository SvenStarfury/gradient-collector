// One shared curve: the math and the widget. A curve is {pts:[{x,y,s}]}, s=1 marks a sharp point.
import { cl } from './color.js';

export const PRESETS = {
  linear: [[0, 0], [1, 1]],
  in: [[0, 0], [.6, .2], [1, 1]],
  out: [[0, 0], [.4, .8], [1, 1]],
  s: [[0, 0], [.3, .12], [.7, .88], [1, 1]],
  bell: [[0, 0], [.5, 1], [1, 0]],
  flat: [[0, 1], [1, 1]],
};
export const mk = (name = 'linear') => ({ pts: PRESETS[name].map(([x, y]) => ({ x, y, s: 0 })) });
export const copy = c => ({ pts: c.pts.map(p => ({ ...p })) });

// Hermite segments; smooth points get a clamped (monotone-friendly) tangent, sharp points use each side's secant.
export function evaluator(c) {
  const P = [...c.pts].sort((a, b) => a.x - b.x), n = P.length;
  if (n === 1) return () => P[0].y;
  const sec = []; for (let i = 0; i < n - 1; i++) { const dx = P[i + 1].x - P[i].x; sec.push(dx > 1e-6 ? (P[i + 1].y - P[i].y) / dx : 0); }
  const tan = P.map((p, i) => {
    if (i === 0) return sec[0]; if (i === n - 1) return sec[n - 2];
    const a = sec[i - 1], b = sec[i]; if (a * b <= 0) return 0; return (a + b) / 2;
  });
  return x => {
    if (x <= P[0].x) return P[0].y; if (x >= P[n - 1].x) return P[n - 1].y;
    let i = 0; while (i < n - 2 && x > P[i + 1].x) i++;
    const a = P[i], b = P[i + 1], h = b.x - a.x; if (h < 1e-6) return b.y;
    const t = (x - a.x) / h, t2 = t * t, t3 = t2 * t;
    const m0 = a.s ? sec[i] : tan[i], m1 = b.s ? sec[i] : tan[i + 1];
    return (2 * t3 - 3 * t2 + 1) * a.y + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b.y + (t3 - t2) * h * m1;
  };
}
export const isIdentity = c => c.pts.length === 2 && c.pts.every(p => Math.abs(p.x - p.y) < 1e-4);

const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const ICON = k => { const f = evaluator(mk(k)); let d = ''; for (let i = 0; i <= 16; i++) { const x = i / 16; d += (i ? 'L' : 'M') + (2 + x * 14).toFixed(1) + ' ' + (16 - cl(f(x)) * 14).toFixed(1); } return `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`; };

// opts: {get, set(curve, final), paint(ctx,w,h) for a backdrop, label, onPresetsOnly}
export function curveWidget(el, opts) {
  el.classList.add('cv');
  el.innerHTML = `<div class="cv-pre" role="group" aria-label="${opts.label || 'Curve'} presets">${Object.keys(PRESETS).map(k => `<button type="button" class="ico" data-p="${k}" title="${k}" aria-label="Preset ${k}">${ICON(k)}</button>`).join('')}<button type="button" class="ico" data-a="mirror" title="Mirror left to right" aria-label="Mirror">⇋</button><button type="button" class="ico" data-a="invert" title="Flip upside down" aria-label="Invert">⇅</button></div>
  <canvas class="cv-c" tabindex="0" aria-label="${opts.label || 'Curve'}. Tap to add a point, drag to move, drag far out, right-click or long-press to delete, double-tap for sharp or smooth"></canvas>
  <div class="cv-f"><span class="mono cv-xy">–</span><span class="seg cv-pt" role="group" aria-label="Point type"><button type="button" data-s="0">⌒ smooth</button><button type="button" data-s="1">∧ sharp</button></span></div>`;
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), xy = el.querySelector('.cv-xy');
  let sel = -1, drag = null, lp = null;
  const cur = () => opts.get();
  const R = () => cv.getBoundingClientRect(), PAD = 8;
  const toPx = (p, r) => [PAD + p.x * (r.width - 2 * PAD), PAD + (1 - p.y) * (r.height - 2 * PAD)];
  const fromPx = (e, r) => ({ x: (e.clientX - r.left - PAD) / (r.width - 2 * PAD), y: 1 - (e.clientY - r.top - PAD) / (r.height - 2 * PAD) });
  function draw() {
    const c = cur(); if (!c) return; const r = R(), d = devicePixelRatio || 1; if (!r.width) return;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    const w = r.width, h = r.height; ctx.fillStyle = css('--widget-bg'); ctx.fillRect(0, 0, w, h);
    if (opts.paint) opts.paint(ctx, w, h, PAD);
    ctx.strokeStyle = css('--widget-grid'); ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < 4; i++) { const x = PAD + i / 4 * (w - 2 * PAD), y = PAD + i / 4 * (h - 2 * PAD); ctx.moveTo(x, PAD); ctx.lineTo(x, h - PAD); ctx.moveTo(PAD, y); ctx.lineTo(w - PAD, y); }
    ctx.stroke();
    const f = evaluator(c); ctx.strokeStyle = css('--widget-line'); ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 96; i++) { const x = i / 96, [px, py] = toPx({ x, y: cl(f(x), -0.05, 1.05) }, r); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    c.pts.forEach((p, i) => { const [px, py] = toPx(p, r), gone = drag?.out && i === sel; ctx.globalAlpha = gone ? .3 : 1; ctx.fillStyle = i === sel ? css('--live') : css('--widget-handle'); ctx.strokeStyle = css('--widget-handle-edge'); ctx.lineWidth = 2; ctx.beginPath();
      if (p.s) { ctx.moveTo(px, py - 6); ctx.lineTo(px + 6, py); ctx.lineTo(px, py + 6); ctx.lineTo(px - 6, py); ctx.closePath(); } else ctx.arc(px, py, 5.5, 0, 7);
      ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; });
    const p = c.pts[sel]; xy.textContent = p ? `${p.x.toFixed(2)}, ${p.y.toFixed(2)}` : '–';
    el.querySelectorAll('.cv-pt button').forEach(b => b.setAttribute('aria-pressed', !!p && +b.dataset.s === (p.s || 0)));
  }
  const hit = (e, r) => { const c = cur(), rad = matchMedia('(pointer:coarse)').matches ? 22 : 12; let best = -1, bd = rad; c.pts.forEach((p, i) => { const [px, py] = toPx(p, r), d = Math.hypot(px - (e.clientX - r.left), py - (e.clientY - r.top)); if (d < bd) { bd = d; best = i; } }); return best; };
  const isEnd = (c, i) => { const xs = c.pts.map(p => p.x); return c.pts[i].x === Math.min(...xs) || c.pts[i].x === Math.max(...xs); };
  const del = i => { const c = cur(); if (c.pts.length < 3 || isEnd(c, i)) return; c.pts.splice(i, 1); sel = -1; opts.set(c, true); draw(); };
  cv.addEventListener('contextmenu', e => { e.preventDefault(); const i = hit(e, R()); if (i >= 0) del(i); });
  cv.addEventListener('dblclick', e => { const i = hit(e, R()); if (i < 0) return; const c = cur(); c.pts[i].s = c.pts[i].s ? 0 : 1; opts.set(c, true); draw(); });
  cv.addEventListener('pointerdown', e => {
    if (e.button) return; const r = R(), c = cur(); let i = hit(e, r);
    if (i < 0) { const q = fromPx(e, r); c.pts.push({ x: cl(q.x), y: cl(q.y), s: 0 }); i = c.pts.length - 1; opts.set(c, false); }
    sel = i; const end = isEnd(c, i); drag = { i, end, x0: c.pts[i].x, sx: e.clientX, sy: e.clientY, moved: false, out: false };
    cv.setPointerCapture(e.pointerId); clearTimeout(lp);
    if (e.pointerType !== 'mouse') lp = setTimeout(() => { if (drag && !drag.moved) { drag = null; del(i); } }, 550);
    draw();
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) { drag.moved = true; clearTimeout(lp); }
    if (!drag.moved) return; const r = R(), q = fromPx(e, r), c = cur(), p = c.pts[drag.i];
    drag.out = !drag.end && c.pts.length > 2 && (q.y < -.35 || q.y > 1.35 || q.x < -.2 || q.x > 1.2);
    p.y = cl(q.y); if (!drag.end) p.x = cl(q.x, .001, .999); opts.set(c, false); draw();
  });
  const up = () => { clearTimeout(lp); if (!drag) return; const d = drag; drag = null; if (d.out) del(d.i); else { opts.set(cur(), true); draw(); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', e => {
    const c = cur(); if (sel < 0 || !c.pts[sel]) { if (e.key === 'Tab') return; sel = 0; draw(); return; }
    const p = c.pts[sel], s = e.shiftKey ? .1 : .01;
    if (e.key === 'ArrowUp') p.y = cl(p.y + s); else if (e.key === 'ArrowDown') p.y = cl(p.y - s);
    else if (e.key === 'ArrowLeft' && !isEnd(c, sel)) p.x = cl(p.x - s, .001, .999); else if (e.key === 'ArrowRight' && !isEnd(c, sel)) p.x = cl(p.x + s, .001, .999);
    else if (e.key === 'Delete' || e.key === 'Backspace') { del(sel); e.preventDefault(); return; }
    else if (e.key === ']') sel = (sel + 1) % c.pts.length; else if (e.key === '[') sel = (sel + c.pts.length - 1) % c.pts.length; else return;
    e.preventDefault(); opts.set(c, true); draw();
  });
  el.querySelector('.cv-pre').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; let c = cur();
    if (b.dataset.p) c = mk(b.dataset.p); else if (b.dataset.a === 'mirror') c = { pts: c.pts.map(p => ({ ...p, x: 1 - p.x })) }; else c = { pts: c.pts.map(p => ({ ...p, y: 1 - p.y })) };
    sel = -1; opts.set(c, true); draw();
  });
  el.querySelector('.cv-pt').addEventListener('click', e => { const b = e.target.closest('button'), c = cur(); if (!b || !c.pts[sel]) return; c.pts[sel].s = +b.dataset.s; opts.set(c, true); draw(); });
  new ResizeObserver(draw).observe(cv);
  return { draw };
}
