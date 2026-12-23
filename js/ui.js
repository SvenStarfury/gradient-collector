// Shared pieces: icons, buttons, segments, stars, gradient fills, dialogs, and the in-place redraw.
import { graded } from './grade.js';
import { sampler } from './color.js';
import { key } from './auto.js';
import { D, by, label } from './store.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const ICONS = {
  undo: 'M5.5 3 2.5 6l3 3M2.5 6h7a4 4 0 0 1 0 8H7', redo: 'M10.5 3l3 3-3 3M13.5 6h-7a4 4 0 0 0 0 8H9', plus: 'M8 3v10M3 8h10', image: 'M2.5 3.5h11v9h-11zM2.5 10.5l3-3 2.5 2.5 2-2 3.5 3.5M10.5 6h.01', paste: 'M5.5 3h-2v11h9V3h-2M6 2h4v2.5H6z', file: 'M4 2h5l3 3v9H4zM9 2v3h3', arch: 'M2.5 3h11v3h-11zM3.5 6v7h9V6M6.5 9h3', grip: 'M6 4h.01M10 4h.01M6 8h.01M10 8h.01M6 12h.01M10 12h.01', back: 'M9.5 3.5 5 8l4.5 4.5', next: 'M6.5 3.5 11 8l-4.5 4.5', down: 'M4 6l4 4 4-4', up: 'M4 10l4-4 4 4', flip: 'M2.5 5.5h11L11 3M13.5 10.5h-11L5 13', even: 'M2.5 3v10M8 3v10M13.5 3v10', dice: 'M8 1.8 13.5 5v6L8 14.2 2.5 11V5zM2.5 5 8 8.2 13.5 5M8 8.2v6', copy: 'M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3', send: 'M3 13 13 3M6 3h7v7', x: 'M4 4l8 8M12 4l-8 8', compare: 'M2.5 3h11v4h-11zM2.5 9h11v4h-11z', save: 'M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10', eye: 'M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8zM8 6.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6', theme: 'M8 2.5a5.5 5.5 0 1 0 0 11zM8 2.5a5.5 5.5 0 0 1 0 11', keys: 'M2 4.5h12v7H2zM4.5 7h.01M7 7h.01M9.5 7h.01M12 7h.01M5.5 9.5h5', dots: 'M4 8h.01M8 8h.01M12 8h.01', even0: 'M3 5h10',
};
export const svg = d => `<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`, ic = n => svg(ICONS[n]);
export const btn = (t, a, o = {}) => `<button type="button" class="btn ${o.c || ''}${t ? '' : ' ib'}" data-a="${a}"${o.off ? ' disabled' : ''}${o.l ? ` aria-label="${esc(o.l)}" title="${esc(o.l)}"` : ''}>${o.i ? ic(o.i) : ''}${o.svg || ''}${t}${o.k ? `<span class="kbd">${o.k}</span>` : ''}</button>`;
export const seg = (opts, cur, a, l) => `<span class="seg" role="group" aria-label="${l}">${opts.map(([v, t]) => `<button type="button" data-a="${a}:${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</span>`;
export const stars = id => { const n = D.stars[id] || 0; return `<span class="st" role="group" aria-label="${n} of 5 stars">${[1, 2, 3, 4, 5].map(k => `<button type="button" data-a="star:${id}:${k}" class="${k <= n ? 'on' : ''}" aria-label="${k} stars">${k <= n ? '★' : '☆'}</button>`).join('')}</span>`; };
export const named = g => `<span class="nm${g.name ? '' : ' un'}">${esc(label(g))}</span>`;

/* ---- gradient fills: drawn once per gradient with the ramp's own sampler, kept as CSS variables ---- */
const cv = document.createElement('canvas'), cx = cv.getContext('2d');
export function strip(f, vert, n) {
  cv.width = vert ? 1 : n; cv.height = vert ? n : 1; const im = cx.createImageData(cv.width, cv.height);
  for (let i = 0; i < n; i++) { const c = f((i + .5) / n); for (let k = 0; k < 3; k++) im.data[i * 4 + k] = Math.round(Math.min(1, Math.max(0, c[k])) * 255); im.data[i * 4 + 3] = 255; }
  cx.putImageData(im, 0, 0); return `url(${cv.toDataURL()})`;
}
const drawn = new Map();
function need(name, g, make) { const k = key(g); if (drawn.get(name) !== k) { drawn.set(name, k); document.documentElement.style.setProperty(name, make()); } return `background-image:var(${name})`; }
export const across = id => { const g = by(id); return need('--h-' + id, g, () => strip(graded(g), 0, 700)); };
export const down = id => { const g = by(id); return need('--v-' + id, g, () => strip(graded(g), 1, 320)); };
// Fills for things that are not in the library: the ungraded ramp, a sampled picture, pasted text.
export const loose = (name, g, plain) => need('--x-' + name, g, () => strip((plain ? sampler : graded)(g), 0, 700));

/* ---- redraw: morphs the page in place, so scroll, focus and drags survive ---- */
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; } if (a.nodeType !== 1) return;
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  const A = [...a.childNodes], B = [...b.childNodes]; B.forEach((n, i) => A[i] ? morph(A[i], n) : a.append(n)); A.slice(B.length).forEach(n => n.remove());
}
export function put(el, html) { const t = document.createElement('template'); t.innerHTML = html; const n = el.cloneNode(false); n.append(t.content); morph(el, n); }

let tm; export function say(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => el.classList.remove('on'), 2200); }
export async function copyText(t, done, fallback) { try { await navigator.clipboard.writeText(t); say(done); } catch { if (fallback) { fallback.focus(); fallback.select(); say('Selected. Press Ctrl C'); } else say('Copy was blocked here'); } }

// In-page prompt and confirm. Resolves to the text, true, or null.
export function ask(title, value = '', ok = 'ok') {
  return new Promise(res => {
    const m = document.createElement('div'), text = value !== null; m.className = 'scrim mid ask gc';
    m.innerHTML = `<form class="dlg" role="dialog" aria-label="${esc(title)}"><b>${esc(title)}</b>${text ? `<input class="in" value="${esc(value)}" maxlength="40" aria-label="${esc(title)}">` : ''}<div class="row"><button class="btn pri">${esc(ok)}</button><button type="button" class="btn" data-no>cancel</button></div></form>`;
    document.body.append(m); const f = $('form', m), i = $('input', m); (i || $('button', f)).focus(); i?.select();
    const done = v => { m.remove(); res(v); };
    f.onsubmit = e => { e.preventDefault(); done(text ? i.value.trim() || null : true); }; $('[data-no]', m).onclick = () => done(null);
    m.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') done(null); }); m.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === m) done(null); });
  });
}
