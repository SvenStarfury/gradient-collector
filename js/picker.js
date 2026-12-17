// Color picker with OKLCH, HSV and RGB modes. Popover on desktop, bottom sheet on phones (or forced by a setting).
import { cl, h2r, r2h, hsv, rgbOf, lch, lchToLab, inGamut, fitGamut, unlch, unlab, okHex } from './color.js';
import { $, scrub, seg } from './ui.js';
import { S, saveSettings } from './store.js';

const CMAX = .37;
let tgt = null, lc = [.7, .1, 30], hv = [0, 0, 1], rgb = [1, 1, 1], sl = [];
const mode = () => S.settings.pickMode;
const hex = () => tgt ? tgt.get() : '#FFFFFF';
function fromHex(h) { rgb = h2r(h); const n = lch(rgb); if (n[1] < .002) n[2] = lc[2]; lc = n; const v = hsv(rgb); if (v[1] === 0 || v[2] === 0) v[0] = hv[0]; if (v[2] === 0) v[1] = hv[1]; hv = v; }
function push(final) { const h = mode() === 'oklch' ? r2h(unlch(lc)) : mode() === 'hsv' ? r2h(rgbOf(...hv)) : r2h(rgb); tgt.set(h, final); if (mode() !== 'oklch') { const n = lch(h2r(h)); if (n[1] > .002) lc = n; else lc = [n[0], n[1], lc[2]]; } if (mode() !== 'hsv') { const v = hsv(h2r(h)); if (v[1] > 0 && v[2] > 0) hv = v; else hv = [hv[0], v[1], v[2]]; } if (mode() !== 'rgb') rgb = h2r(h); draw(); }

function build() {
  const m = mode(), box = $('cp-sl'); box.innerHTML = '';
  const defs = m === 'oklch' ? [['lightness', 0, 1, .001, () => lc[0], v => lc[0] = v], ['chroma', 0, CMAX, .001, () => lc[1], v => lc[1] = v, v => v.toFixed(3)], ['hue', 0, 360, .5, () => lc[2], v => lc[2] = v, v => v.toFixed(1) + '°']]
    : m === 'hsv' ? [['hue', 0, 1, .001, () => hv[0], v => hv[0] = v, v => (v * 360).toFixed(0) + '°'], ['saturation', 0, 1, .001, () => hv[1], v => hv[1] = v], ['value', 0, 1, .001, () => hv[2], v => hv[2] = v]]
      : [0, 1, 2].map(i => [['red', 'green', 'blue'][i], 0, 255, 1, () => Math.round(rgb[i] * 255), v => rgb[i] = v / 255]);
  sl = defs.map(([label, min, max, step, get, put, fmt]) => { const e = scrub({ label, min, max, step, get, fmt, def: get(), set: (v, f) => { put(v); push(f); } }); box.appendChild(e); return e; });
  seg($('cp-mode'), m); draw();
}
let planeKey = '';
function draw() {
  if (!tgt) return; const m = mode(), pl = $('cp-plane'), st = $('cp-strip'), W = pl.width, H = pl.height, x = pl.getContext('2d');
  const key = m === 'oklch' ? 'o' + lc[2].toFixed(1) : 'h' + hv[0].toFixed(3);
  if (key !== planeKey) {
    planeKey = key; const im = x.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      let c, out = false;
      if (m === 'oklch') { const L = 1 - j / (H - 1), C = i / (W - 1) * CMAX, lab = lchToLab([L, C, lc[2]]); out = !inGamut(lab); c = out ? unlab(lchToLab(fitGamut([L, C, lc[2]]))) : unlab(lab); }
      else c = rgbOf(hv[0], i / (W - 1), 1 - j / (H - 1));
      const k = (j * W + i) * 4, dim = out ? (((i + j) >> 2) & 1 ? .55 : .7) : 1; im.data[k] = c[0] * 255 * dim; im.data[k + 1] = c[1] * 255 * dim; im.data[k + 2] = c[2] * 255 * dim; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); pl._img = im;
  } else x.putImageData(pl._img, 0, 0);
  const [px, py] = m === 'oklch' ? [lc[1] / CMAX * W, (1 - lc[0]) * H] : [hv[1] * W, (1 - hv[2]) * H];
  x.lineWidth = 3; x.strokeStyle = '#000'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#fff'; x.stroke();
  const sx = st.getContext('2d'), SH = st.height, SW = st.width, g = sx.createLinearGradient(0, 0, 0, SH);
  for (let i = 0; i <= 12; i++) { const h = i / 12; g.addColorStop(h, r2h(m === 'oklch' ? unlch([.72, .14, h * 360]) : rgbOf(h, 1, 1))); }
  sx.fillStyle = g; sx.fillRect(0, 0, SW, SH); const hy = (m === 'oklch' ? lc[2] / 360 : hv[0]) * SH;
  sx.fillStyle = '#fff'; sx.fillRect(0, hy - 2, SW, 4); sx.strokeStyle = '#000'; sx.strokeRect(.5, hy - 3, SW - 1, 6);
  const h = hex(); $('cp-new').style.background = h; if (document.activeElement !== $('cp-hex')) $('cp-hex').value = h;
  $('cp-warn').hidden = !(m === 'oklch' && !inGamut(lchToLab(lc)));
  sl.forEach(s => s.sync());
}
function ptr(el, fn) {
  let on = false; const f = e => { const r = el.getBoundingClientRect(); fn(cl((e.clientX - r.left) / r.width), cl((e.clientY - r.top) / r.height)); push(false); };
  el.addEventListener('pointerdown', e => { on = true; el.setPointerCapture(e.pointerId); f(e); });
  el.addEventListener('pointermove', e => on && f(e));
  el.addEventListener('pointerup', () => { if (on) { on = false; push(true); } });
}
const asSheet = () => S.settings.picker === 'sheet' || (S.settings.picker === 'auto' && matchMedia('(max-width: 700px)').matches);
export function openPicker(target, anchor) {
  tgt = target; fromHex(hex()); $('cp-old').style.background = hex(); const cp = $('cp'); cp.hidden = false; planeKey = '';
  cp.classList.toggle('sheet', asSheet()); build(); place(anchor);
}
export function place(anchor) {
  const cp = $('cp'); if (cp.hidden || cp.classList.contains('sheet') || !anchor) { cp.style.left = cp.style.top = ''; return; }
  const r = anchor.getBoundingClientRect(), w = cp.offsetWidth, h = cp.offsetHeight;
  let left = r.left + r.width / 2 - w / 2, top = r.bottom + 10; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 10);
  cp.style.left = cl(left, 8, innerWidth - w - 8) + 'px'; cp.style.top = top + 'px';
}
export const pickerOpen = () => !$('cp').hidden;
export function closePicker() { if ($('cp').hidden) return; $('cp').hidden = true; const t = tgt; tgt = null; t?.done?.(); }
export const refreshPicker = () => { if (tgt) { fromHex(hex()); draw(); } };
export function initPicker() {
  ptr($('cp-plane'), (u, v) => { if (mode() === 'oklch') { lc[1] = u * CMAX; lc[0] = 1 - v; } else { hv[1] = u; hv[2] = 1 - v; } });
  ptr($('cp-strip'), (u, v) => { if (mode() === 'oklch') lc[2] = v * 360; else hv[0] = v; });
  $('cp-mode').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.settings.pickMode = b.dataset.v; saveSettings(); fromHex(hex()); planeKey = ''; build(); });
  $('cp-hex').addEventListener('change', e => { const v = okHex(e.target.value); if (v) { fromHex(v); tgt.set(v, true); draw(); } else draw(); });
  $('cp-old').addEventListener('click', () => { const v = $('cp-old').style.background; const h = r2h((v.match(/\d+/g) || [255, 255, 255]).slice(0, 3).map(n => n / 255)); fromHex(h); tgt.set(h, true); draw(); });
  $('cp-x').addEventListener('click', closePicker);
}
