// Image sampling: exact points, or a drawn path (smooth freehand or straight corners), with exact colors or auto picks.
import { cl, r2h, lab, dist, h2r } from './color.js';
import { graded } from './grade.js';
import { S, commit, saveSettings } from './store.js';
import { $, esc, say, scrub, seg } from './ui.js';
import { fresh, render as renderEd, hooks } from './editor.js';
import { autoName } from './auto.js';

const pic = $('pic'), ov = $('ov'), px2 = pic.getContext('2d', { willReadFrequently: true });
let W = 900, H = 560, px = null, imgs = [], cur = -1;
const st = S.settings, M = () => S.ed.marks;
const kind = () => st.sampleMode === 'points' ? 'points' : st.pathStyle;

function sample() {
  const g = px2.createLinearGradient(0, 0, 0, H);[[0, '#141a3f'], [.3, '#4b3a78'], [.55, '#d8698a'], [.7, '#ffb27a'], [.74, '#ffd9a0']].forEach(([o, c]) => g.addColorStop(o, c)); px2.fillStyle = g; px2.fillRect(0, 0, W, H);
  const s = px2.createRadialGradient(610, 395, 10, 610, 395, 120); s.addColorStop(0, '#fff6d8'); s.addColorStop(.35, '#ffe2a8cc'); s.addColorStop(1, '#ffb27a00'); px2.fillStyle = s; px2.fillRect(0, 0, W, H);
  [['#5a3a66', [[0, 380], [160, 330], [330, 372], [520, 318], [720, 366], [900, 330]]], ['#352446', [[0, 430], [200, 392], [420, 440], [640, 396], [900, 432]]], ['#1a1226', [[0, 480], [260, 452], [560, 492], [900, 458]]]].forEach(([c, pts]) => { px2.fillStyle = c; px2.beginPath(); px2.moveTo(0, H); pts.forEach(([x, y], i) => { if (!i) px2.lineTo(x, y); else { const [a, b] = pts[i - 1]; px2.quadraticCurveTo(a + (x - a) / 2, Math.min(b, y) - 24, x, y); } }); px2.lineTo(W, H); px2.fill(); });
  px = px2.getImageData(0, 0, W, H).data;
}
function avg(x0, y0, w = st.wid) { let r = 0, g = 0, b = 0, c = 0; const s = Math.max(1, w / 3); for (let i = -w; i <= w; i += s) for (let j = -w; j <= w; j += s) { const x = Math.round(x0 + i), y = Math.round(y0 + j); if (x < 0 || y < 0 || x >= W || y >= H) continue; const k = (y * W + x) * 4; r += px[k]; g += px[k + 1]; b += px[k + 2]; c++; } return c ? [r / c / 255, g / c / 255, b / c / 255] : [0, 0, 0]; }
// arc-length helpers over a polyline
function arcs(P) { const a = [0]; for (let i = 1; i < P.length; i++) a.push(a[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y)); return a; }
function at(P, A, t) { const L = A.at(-1) * t; let i = 1; while (i < P.length - 1 && A[i] < L) i++; const d = A[i] - A[i - 1] || 1, u = cl((L - A[i - 1]) / d); return { x: P[i - 1].x + (P[i].x - P[i - 1].x) * u, y: P[i - 1].y + (P[i].y - P[i - 1].y) * u }; }
function along(P, n) { if (P.length < 2) return []; const A = arcs(P), w = Math.max(1, st.wid / 2); const o = []; for (let i = 0; i < n; i++) { const q = at(P, A, i / (n - 1)); o.push(avg(q.x, q.y, w)); } return o.map((_, i) => { const a = o.slice(Math.max(0, i - 2), i + 3); return [0, 1, 2].map(j => a.reduce((s, v) => s + v[j], 0) / a.length); }); }
// keep the samples that bend the blend most (Douglas-Peucker in OKLab)
function fit(Sm, K) {
  const L = Sm.map(lab), n = Sm.length, ch = [0, n - 1];
  while (ch.length < K) { let best = 0, bj = -1; for (let s = 0; s < ch.length - 1; s++) { const a = ch[s], b = ch[s + 1]; for (let j = a + 1; j < b; j++) { const u = (j - a) / (b - a), e = dist(L[j], L[a].map((v, q) => v + (L[b][q] - v) * u)); if (e > best) { best = e; bj = j; } } } if (bj < 0 || best < .004) break; ch.push(bj); ch.sort((a, b) => a - b); }
  return ch.map(j => ({ p: +(j / (n - 1)).toFixed(4), c: r2h(Sm[j]) }));
}
function stopsFromMarks() {
  const m = M(), P = m.pts, n = P.length; if (!n) return null;
  if (n === 1) { const c = r2h(avg(P[0].x, P[0].y)); return [{ p: 0, c }, { p: 1, c }]; }
  if (st.stopsFrom === 'auto') return fit(along(P, 160), st.k);
  if (m.kind === 'points') return P.map((q, i) => ({ p: +(i / (n - 1)).toFixed(4), c: r2h(avg(q.x, q.y)) }));
  if (m.kind === 'straight') { const A = arcs(P), T = A.at(-1) || 1; return P.map((q, i) => ({ p: +(A[i] / T).toFixed(4), c: r2h(avg(q.x, q.y)) })); }
  return along(P, st.k).map((c, i, a) => ({ p: +(i / (a.length - 1)).toFixed(4), c: r2h(c) }));
}
function extract(isNew) {
  const s = stopsFromMarks(); if (!s) return; const e = S.ed;
  if (isNew) fresh(s, { src: imgs[cur]?.name || '' }); else { e.stops = s; if (e.nameAuto) e.name = autoName(e, e.nameSeed || 1); }
  renderEd();
}

// ---------- overlay ----------
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export function draw() {
  const r = ov.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return;
  ov.width = Math.round(r.width * d); ov.height = Math.round(r.height * d); const x = ov.getContext('2d'), k = r.width / W; x.setTransform(d * k, 0, 0, d * k, 0, 0);
  const m = M(), P = m?.pts || [], u = 1 / k;
  if (P.length > 1 && m.kind !== 'points') {
    const A = arcs(P), T = A.at(-1) || 1, f = graded(S.ed);
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#000a'; x.lineWidth = 17 * u; x.beginPath(); P.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 14 * u; x.stroke(); x.lineWidth = 10 * u;
    const N = Math.min(240, Math.max(24, Math.round(T * k / 4)));
    for (let i = 0; i < N; i++) { const a = at(P, A, i / N), b = at(P, A, (i + 1) / N); x.strokeStyle = r2h(f((i + .5) / N)); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
  } else if (P.length > 1) { x.setLineDash([4 * u, 4 * u]); x.strokeStyle = '#fffc'; x.lineWidth = 1.5 * u; x.beginPath(); P.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke(); x.setLineDash([]); }
  const show = m?.kind === 'smooth' ? [0, P.length - 1] : P.map((_, i) => i);
  for (const i of show) {
    const q = P[i]; if (!q) continue; const rad = (m.kind === 'points' ? 11 : 8) * u;
    x.fillStyle = r2h(avg(q.x, q.y)); x.beginPath(); x.arc(q.x, q.y, rad, 0, 7); x.fill(); x.lineWidth = 3 * u; x.strokeStyle = i === hot ? css('--live') : '#fff'; x.stroke(); x.lineWidth = 1 * u; x.strokeStyle = '#000'; x.beginPath(); x.arc(q.x, q.y, rad + 2 * u, 0, 7); x.stroke();
    if (m.kind === 'points') { x.font = `600 ${13 * u}px Geist, sans-serif`; x.lineWidth = 3 * u; x.strokeStyle = '#000'; x.fillStyle = '#fff'; x.strokeText(i + 1, q.x + 14 * u, q.y - 10 * u); x.fillText(i + 1, q.x + 14 * u, q.y - 10 * u); }
  }
  const R = $('raw'), rx = R.getContext('2d'), im = rx.createImageData(400, 1), Sm = P.length > 1 && m.kind !== 'points' ? along(P, 400) : Array.from({ length: 400 }, (_, i) => graded(S.ed)(i / 399));
  Sm.forEach((c, i) => im.data.set([...c.map(v => Math.round(cl(v) * 255)), 255], i * 4)); rx.putImageData(im, 0, 0);
  if (st.debug) $('srcnote').textContent = `debug · ${W}×${H} · ${P.length} pts · ${m?.kind || '–'} · ${st.stopsFrom}`;
}

// ---------- pointer ----------
let hot = -1, drag = null, lp = null;
const ipt = e => { const r = ov.getBoundingClientRect(); return { x: cl((e.clientX - r.left) / r.width * W, 0, W - 1), y: cl((e.clientY - r.top) / r.height * H, 0, H - 1) }; };
function hit(e) { const m = M(); if (!m) return -1; const r = ov.getBoundingClientRect(), k = r.width / W, rad = (matchMedia('(pointer:coarse)').matches ? 24 : 14) / k, p = ipt(e); let b = -1, bd = rad; m.pts.forEach((q, i) => { if (m.kind === 'smooth' && i && i < m.pts.length - 1) return; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = i; } }); return b; }
function delPt(i) { const m = M(); if (!m || m.kind === 'smooth') return; m.pts.splice(i, 1); hot = -1; if (m.pts.length) extract(false); commit(); draw(); }
const ensure = () => { if (!M() || M().kind !== kind()) S.ed.marks = { kind: kind(), pts: [] }; return M(); };
function chaikin(P, it = 2) { for (let n = 0; n < it; n++) { const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; o.push({ x: a.x * .75 + b.x * .25, y: a.y * .75 + b.y * .25 }, { x: a.x * .25 + b.x * .75, y: a.y * .25 + b.y * .75 }); } o.push(P.at(-1)); P = o; } return P; }
function resample(P, n) { const A = arcs(P); return Array.from({ length: n }, (_, i) => { const q = at(P, A, i / (n - 1)); return { x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 }; }); }
ov.addEventListener('contextmenu', e => { e.preventDefault(); const i = hit(e); if (i >= 0) delPt(i); });
ov.addEventListener('pointerdown', e => {
  if (e.button) return; ov.setPointerCapture(e.pointerId); const p = ipt(e), i = hit(e);
  if (i >= 0) { hot = i; drag = { t: 'move', i, sx: e.clientX, sy: e.clientY, moved: false, orig: M().pts.map(q => ({ ...q })), p0: p }; if (e.pointerType !== 'mouse' && M().kind !== 'smooth') lp = setTimeout(() => { if (drag && !drag.moved) { drag = null; delPt(i); } }, 550); draw(); return; }
  const m = ensure();
  if (m.kind === 'smooth') { m.pts = [p]; drag = { t: 'draw' }; draw(); return; }
  const isNew = !m.pts.length; m.pts.push({ x: Math.round(p.x), y: Math.round(p.y) }); hot = m.pts.length - 1; drag = { t: 'move', i: hot, sx: e.clientX, sy: e.clientY, moved: true, orig: m.pts.map(q => ({ ...q })), p0: p }; extract(isNew); draw();
});
ov.addEventListener('pointermove', e => {
  if (!drag) return; const m = M(), p = ipt(e);
  if (drag.t === 'draw') { const l = m.pts.at(-1); if (Math.hypot(p.x - l.x, p.y - l.y) * ov.getBoundingClientRect().width / W > 3) { m.pts.push(p); draw(); } return; }
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return; drag.moved = true; clearTimeout(lp);
  const dx = p.x - drag.p0.x, dy = p.y - drag.p0.y;
  if (m.kind === 'smooth') { const n = drag.orig.length - 1; m.pts = drag.orig.map((q, j) => { const w = drag.i === 0 ? 1 - j / n : j / n; return { x: cl(q.x + dx * w, 0, W - 1), y: cl(q.y + dy * w, 0, H - 1) }; }); }
  else m.pts[drag.i] = { x: Math.round(cl(drag.orig[drag.i].x + dx, 0, W - 1)), y: Math.round(cl(drag.orig[drag.i].y + dy, 0, H - 1)) };
  extract(false); draw();
});
const up = () => {
  clearTimeout(lp); if (!drag) return; const d = drag; drag = null; const m = M();
  if (d.t === 'draw') { if (m.pts.length < 2) { m.pts = []; draw(); return; } m.pts = resample(chaikin(m.pts), 64); extract(true); }
  commit(); draw();
};
ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);

export function autoLine() {
  const mg = Math.min(W, H) * .04; let best = -1, line;
  for (let a = 0; a < 8; a++) { const t = a * Math.PI / 8, c = Math.cos(t), s = Math.sin(t), r = Math.min(Math.abs(c) > 1e-6 ? (W / 2 - mg) / Math.abs(c) : 1e9, Math.abs(s) > 1e-6 ? (H / 2 - mg) / Math.abs(s) : 1e9), A = { x: W / 2 - c * r, y: H / 2 - s * r }, B = { x: W / 2 + c * r, y: H / 2 + s * r };
    const L = along([A, B], 48).map(lab); let sc = dist(L[0], L[47]); for (let i = 1; i < 48; i++) { const d = dist(L[i], L[i - 1]); sc += d > .05 ? -1.5 * d : .5 * d; } if (sc > best) { best = sc; line = [A, B]; } }
  st.sampleMode = 'path'; st.pathStyle = 'straight'; st.stopsFrom = 'auto'; saveSettings(); ctl();
  S.ed.marks = { kind: 'straight', pts: line.map(q => ({ x: Math.round(q.x), y: Math.round(q.y) })) }; extract(true); commit(); draw();
}
function setImage(im, name) {
  const s = Math.min(1, 1600 / Math.max(im.width, im.height)); W = Math.max(2, Math.round(im.width * s)); H = Math.max(2, Math.round(im.height * s)); pic.width = W; pic.height = H; px2.drawImage(im, 0, 0, W, H); px = px2.getImageData(0, 0, W, H).data;
  S.ed.marks = null; if (st.sampleMode === 'path') autoLine(); else { commit(); draw(); }
}
function strip() {
  const s = $('strip'); s.hidden = !imgs.length; s.innerHTML = imgs.map((m, i) => `<button class="${i === cur ? 'on' : ''}" data-i="${i}" title="${esc(m.name)}" aria-label="Open ${esc(m.name)}"><img src="${m.url}" alt="" loading="lazy"></button>`).join('');
  $('cnt').textContent = imgs.length ? `${cur + 1}/${imgs.length}` : 'sample'; $('prev').disabled = cur < 1; $('next').disabled = cur >= imgs.length - 1; s.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
export function openImg(i) { if (i < 0 || i >= imgs.length) return; cur = i; const m = imgs[i], im = new Image(); im.onload = () => setImage(im, m.name); im.onerror = () => say('Could not read ' + m.name); im.src = m.url; strip(); }
export const step = d => openImg(cur + d);
function addFiles(fs) {
  const a = [...fs].filter(f => /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name)).sort((a, b) => (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name, undefined, { numeric: true })); if (!a.length) { say('No images found there'); return; }
  const at0 = imgs.length; a.forEach(f => imgs.push({ name: f.name, url: URL.createObjectURL(f) })); openImg(at0); say(a.length + (a.length > 1 ? ' images added' : ' image added'));
}
let kS, wS;
function ctl() {
  seg($('smode'), st.sampleMode); seg($('pstyle'), st.pathStyle); seg($('sfrom'), st.stopsFrom); $('pstyle').hidden = st.sampleMode !== 'path';
  kS.hidden = st.stopsFrom !== 'auto' && kind() !== 'smooth'; ov.style.cursor = st.sampleMode === 'points' ? 'copy' : 'crosshair';
}
export function initViewer() {
  sample();
  kS = scrub({ label: 'stops', min: 2, max: 16, step: 1, def: 5, get: () => st.k, set: (v, f) => { st.k = v; if (M()?.pts.length) extract(false); draw(); if (f) { saveSettings(); commit(); } } });
  wS = scrub({ label: 'sample size', min: 0, max: 30, step: 1, def: 4, get: () => st.wid, set: (v, f) => { st.wid = v; if (M()?.pts.length) extract(false); draw(); if (f) { saveSettings(); commit(); } } });
  $('sctl').append(kS, wS); ctl();
  const segSet = (id, key) => $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; st[key] = b.dataset.v; if (key === 'sampleMode') st.stopsFrom = b.dataset.v === 'points' ? 'exact' : 'auto'; saveSettings(); ctl();
    const m = M(); if (m?.pts.length) { const k = kind(), vtx = x => x === 'points' || x === 'straight'; if (vtx(k) && vtx(m.kind)) m.kind = k; else if (k !== m.kind) S.ed.marks = null; if (M()?.pts.length) extract(false); commit(); } draw(); };
  segSet('smode', 'sampleMode'); segSet('pstyle', 'pathStyle'); segSet('sfrom', 'stopsFrom');
  $('clr').onclick = () => { S.ed.marks = null; commit(); draw(); };
  $('auto').onclick = autoLine;
  $('files').onchange = e => { addFiles(e.target.files); e.target.value = ''; }; $('dir').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
  $('strip').onclick = e => { const b = e.target.closest('button'); if (b) openImg(+b.dataset.i); };
  $('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
  $('big').onclick = e => { const on = $('work').classList.toggle('big'); e.currentTarget.setAttribute('aria-pressed', on); requestAnimationFrame(draw); };
  document.addEventListener('paste', e => { if (e.target.matches?.('input,textarea')) return; const f = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)); if (f.length) { e.preventDefault(); addFiles(f); } });
  const dz = $('drop'); document.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); }); document.addEventListener('dragleave', e => { if (!e.relatedTarget) dz.classList.remove('over'); });
  document.addEventListener('drop', async e => {
    e.preventDefault(); dz.classList.remove('over'); const dt = e.dataTransfer; if (!dt) return; const ents = [...(dt.items || [])].map(i => i.webkitGetAsEntry?.()).filter(Boolean), fl = [...dt.files], out = [];
    if (!ents.some(x => x.isDirectory)) { addFiles(fl); return; }
    const walk = async en => { if (en.isFile) await new Promise(r => en.file(f => { out.push(f); r(); }, () => r())); else if (en.isDirectory) { const rd = en.createReader(); let b; do { b = await new Promise(r => rd.readEntries(r, () => r([]))); for (const x of b) await walk(x); } while (b.length); } };
    for (const x of ents) await walk(x); addFiles(out);
  });
  hooks.viewer = () => draw();
  new ResizeObserver(() => draw()).observe(pic);
}
