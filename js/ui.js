// Small shared UI pieces: HexLab-style scrub fields, toast, sheets and popovers.
import { cl } from './color.js';
export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let tm; export function say(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => el.classList.remove('on'), 1800); }
export async function copyText(t, msg) { try { await navigator.clipboard.writeText(t); say(msg); } catch { say('Copy was blocked, select the text instead'); } }
export function download(name, text, type = 'application/json') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
export const typing = t => t?.matches?.('input,select,textarea,[contenteditable]');
export const seg = (el, val) => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(val)));

// Scrub field: drag sideways to scrub (Shift = fine), tap to type, double-tap to reset, arrows step.
export function scrub({ label, min, max, step = .01, get, set, fmt, def = 0, unit = '' }) {
  const el = document.createElement('div'); el.className = 'scrub'; el.tabIndex = 0; el.setAttribute('role', 'slider');
  el.setAttribute('aria-label', label); el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
  el.innerHTML = `<i class="fill"></i><i class="mark"></i><span class="lb">${esc(label)}</span><b class="val mono"></b>`;
  const f = fmt || (v => (step >= 1 ? Math.round(v) : v.toFixed(2)) + unit), snap = v => cl(Math.round(v / step) * step, min, max);
  const bip = min < 0 && max > 0;
  function sync() {
    const v = get(), u = (v - min) / (max - min), z = bip ? (0 - min) / (max - min) : 0;
    el.querySelector('.fill').style.cssText = `left:${Math.min(u, z) * 100}%;width:${Math.abs(u - z) * 100}%`;
    el.querySelector('.mark').style.left = u * 100 + '%'; el.querySelector('.val').textContent = f(v); el.setAttribute('aria-valuenow', v);
  }
  let d = null, lastTap = 0;
  el.addEventListener('pointerdown', e => { if (e.button || el.querySelector('input')) return; d = { x: e.clientX, y: e.clientY, v: get(), on: false, id: e.pointerId, t: e.pointerType }; });
  el.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) { if (Math.abs(dx) < 4) { if (Math.abs(dy) > 8) d = null; return; } d.on = true; el.setPointerCapture(e.pointerId); el.classList.add('drag'); }
    const w = el.getBoundingClientRect().width; set(snap(d.v + dx / w * (max - min) * (e.shiftKey ? .1 : 1)), false); sync();
  });
  const up = e => {
    if (!d) return; const was = d.on; d = null; el.classList.remove('drag');
    if (was) { set(get(), true); return; }
    const now = Date.now(); if (now - lastTap < 320) { set(def, true); sync(); lastTap = 0; return; } lastTap = now;
    setTimeout(() => { if (lastTap === now) edit(); }, 330);
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { d = null; el.classList.remove('drag'); });
  function edit() {
    const i = document.createElement('input'); i.type = 'text'; i.inputMode = 'decimal'; i.className = 'mono'; i.value = String(+get().toFixed(3)); el.appendChild(i); i.focus(); i.select();
    const done = ok => { if (!i.isConnected) return; const v = parseFloat(i.value); i.remove(); if (ok && !isNaN(v)) { set(snap(v), true); } sync(); el.focus(); };
    i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') done(true); else if (e.key === 'Escape') done(false); });
    i.addEventListener('blur', () => done(true));
  }
  el.addEventListener('keydown', e => {
    if (e.target !== el) return; const k = e.key, s = step * (e.shiftKey ? 10 : 1) * (step < 1 && !e.shiftKey ? 1 : 1);
    if (k === 'ArrowLeft' || k === 'ArrowDown') set(snap(get() - s), true); else if (k === 'ArrowRight' || k === 'ArrowUp') set(snap(get() + s), true);
    else if (k === 'Enter') { edit(); } else if (k === 'Delete' || k === 'Backspace') set(def, true); else return; e.preventDefault(); sync();
  });
  el.sync = sync; sync(); return el;
}

// Sheets/dialogs: a modal panel; on phones it docks to the bottom.
let open = [];
export function sheet(id, show) {
  const el = $(id); if (!el) return; if (show === undefined) show = el.hidden;
  if (show) { el.hidden = false; open = [...open.filter(x => x !== el), el]; el.querySelector('[autofocus],input,button')?.focus({ preventScroll: true }); }
  else { el.hidden = true; open = open.filter(x => x !== el); }
}
export const topSheet = () => open.filter(x => !x.hidden).at(-1);
export function wireSheets() {
  document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) sheet(c.dataset.close, false); const o = e.target.closest('[data-open]'); if (o) sheet(o.dataset.open, true); });
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('pointerdown', e => { if (e.target === m) sheet(m.id, false); }));
}

// In-page prompt and confirm (native dialogs are blocked in some frames). Resolves to the text, true, or null.
export function ask(label, value = '', ok = 'ok') {
  return new Promise(res => {
    const m = document.createElement('div'); m.className = 'modal'; const input = value !== null;
    m.innerHTML = `<form class="dlg" role="dialog" aria-label="${esc(label)}"><b>${esc(label)}</b>${input ? `<input type="text" value="${esc(value)}">` : ''}<div class="row"><button type="submit" class="pri">${esc(ok)}</button><button type="button" data-no>cancel</button></div></form>`;
    document.body.appendChild(m); const f = m.querySelector('form'), i = m.querySelector('input'); (i || f.querySelector('button')).focus(); i?.select();
    const done = v => { m.remove(); res(v); };
    f.onsubmit = e => { e.preventDefault(); done(input ? i.value.trim() || null : true); };
    m.querySelector('[data-no]').onclick = () => done(null); m.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); done(null); } });
    m.addEventListener('pointerdown', e => { if (e.target === m) done(null); });
  });
}
