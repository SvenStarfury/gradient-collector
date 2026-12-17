// The ramp editor: stops, name and tags, grade stack and exports.
import { cl, h2r, r2h, sampler, sorted, okHex } from './color.js';
import { FX, FXK, graded, gradeActive, css, py, hexlab, outStops, newGrade } from './grade.js';
import { curveWidget, mk, copy as ccopy } from './curve.js';
import { autoName, autoTags } from './auto.js';
import { S, commit, uid } from './store.js';
import { $, esc, say, scrub, seg, copyText } from './ui.js';
import { openPicker, closePicker, pickerOpen, refreshPicker, place } from './picker.js';

export const hooks = { lib() { }, viewer() { } };
export let sel = 0;
let tab = 'css', comparing = false;
const E = () => S.ed;
export const parseTags = t => [...new Set(String(t).split(/[\s,]+/).map(x => x.replace(/^#+/, '').toLowerCase().replace(/[^\p{L}\p{N}_+-]/gu, '')).filter(Boolean))];
export const isMine = () => S.mine.some(g => g.id === E().id);
export const allTags = g => ({ own: g.tags || [], auto: autoTags(g, g.tagSeed || 1).filter(t => !(g.tags || []).includes(t)) });
export function blank() { return { id: null, name: '', nameAuto: true, nameSeed: 1, tags: [], tagSeed: 1, interp: 'linear', space: 'oklab', stops: [{ p: 0, c: '#1B2350' }, { p: 1, c: '#FFB27A' }], grade: newGrade(), marks: null, src: '' }; }
// a fresh gradient from new stops (sampling or import): keeps the grade, gets an auto name
export function fresh(stops, extra = {}) {
  const e = E(); Object.assign(e, { id: null, stops, tags: [], tagSeed: 1, nameSeed: 1, nameAuto: true, ...extra }); e.name = autoName(e, 1); sel = Math.min(sel, e.stops.length - 1);
}
export function load(g, own) {
  closePicker(); const m = E().marks;
  S.ed = JSON.parse(JSON.stringify({ ...blank(), ...g, id: own ? g.id : null, marks: m })); sel = 0; commit(); render(); hooks.viewer();
}

// ---------- drawing ----------
function paint(cv, f) { const w = Math.max(2, Math.round(cv.clientWidth * (devicePixelRatio || 1))), x = cv.getContext('2d'); cv.width = w; cv.height = 1; const im = x.createImageData(w, 1); for (let i = 0; i < w; i++) { const c = f(i / (w - 1)); im.data.set([c[0] * 255, c[1] * 255, c[2] * 255, 255].map(Math.round), i * 4); } x.putImageData(im, 0, 0); }
function drawRamp() {
  const e = E(), act = gradeActive(e); paint($('ramp'), comparing || !act ? sampler(e) : sampler(e));
  $('gradedw').hidden = !act; if (act) paint($('graded'), comparing ? sampler(e) : graded(e));
  $('band').style.background = css(comparing ? { ...e, grade: null } : e);
}
function handles() {
  const e = E(); $('hds').innerHTML = e.stops.map((s, i) => `<button class="hs${i === sel ? ' on' : ''}" data-i="${i}" style="left:${s.p * 100}%;--c:${s.c}" aria-label="Stop ${i + 1}, ${s.c} at ${s.p.toFixed(2)}. Enter opens the picker, Delete removes"></button>`).join('');
}
let posS;
function fields() {
  const e = E(), s = e.stops[sel]; if (!s) return; $('si').textContent = `stop ${sorted(e.stops).indexOf(s) + 1}/${e.stops.length}`;
  $('sw').style.background = s.c; if (document.activeElement !== $('hex')) $('hex').value = s.c; posS?.sync();
}
function out() {
  const e = E(), t = allTags(e);
  $('out').textContent = tab === 'css' ? 'background: ' + css(e) + ';' : tab === 'hex' ? outStops(e).map(s => s.c).join('\n') : tab === 'py' ? py(e)
    : tab === 'hexlab' ? JSON.stringify([hexlab(e, [...t.own, ...t.auto])], null, 2)
      : JSON.stringify({ name: e.name, tags: e.tags, interpolation: e.interp, space: e.space, stops: sorted(e.stops).map(s => ({ position: +s.p.toFixed(4), color: s.c })), grade: gradeActive(e) ? e.grade : undefined }, null, 2);
}
function tagsUI() {
  const e = E(), t = allTags(e);
  $('tagl').innerHTML = t.own.map(x => `<span class="chip own">#${esc(x)}<button data-rm="${esc(x)}" aria-label="Remove tag ${esc(x)}">×</button></span>`).join('') + t.auto.map(x => `<button class="chip auto" data-keep="${esc(x)}" title="Auto tag. Click to keep it as your own">#${esc(x)}</button>`).join('');
}
function nameUI() { const e = E(); if (document.activeElement !== $('nm')) $('nm').value = e.name; $('nm').classList.toggle('auto', !!e.nameAuto); }
export function live() { drawRamp(); fields(); out(); if (pickerOpen()) refreshPicker(); hooks.viewer(true); }
export function render() {
  const e = E(); sel = Math.min(sel, e.stops.length - 1);
  seg($('interp'), e.interp); seg($('space'), e.space); seg($('tabs'), tab); nameUI(); tagsUI();
  $('save').textContent = isMine() ? 'save changes' : 'save'; $('saven').hidden = !isMine(); $('src').textContent = e.src ? 'from ' + e.src : '';
  handles(); fxUI(); live();
}

// ---------- stops ----------
const rampX = ev => { const r = $('ramp').getBoundingClientRect(); return +cl((ev.clientX - r.left) / r.width).toFixed(4); };
let drag = null;
function startDrag(ev, i) { drag = { i, x: ev.clientX, y: ev.clientY, moved: false, off: false, id: ev.pointerId }; $('rampw').setPointerCapture(ev.pointerId); }
function pick(i, anchor) {
  sel = i; handles(); fields();
  openPicker({ get: () => E().stops[sel]?.c || '#000000', set: (h, final) => { E().stops[sel].c = h; const b = $('hds').querySelector(`[data-i="${sel}"]`); if (b) b.style.setProperty('--c', h); live(); if (final) commit(); }, done: () => { commit(); tagsUI(); } }, anchor || $('hds').querySelector(`[data-i="${sel}"]`));
}
function removeStop(i) { const e = E(); if (e.stops.length < 3) { say('A ramp needs two stops'); return; } e.stops.splice(i, 1); sel = Math.min(sel, e.stops.length - 1); closePicker(); commit(); render(); }
function wireRamp() {
  const w = $('rampw');
  w.addEventListener('pointerdown', ev => {
    if (ev.button) return; const b = ev.target.closest('.hs');
    if (b) { sel = +b.dataset.i; handles(); fields(); startDrag(ev, sel); return; }
    const e = E(), p = rampX(ev); e.stops.push({ p, c: r2h(sampler(e)(p)) }); sel = e.stops.length - 1; handles(); live(); startDrag(ev, sel); drag.added = true;
  });
  w.addEventListener('pointermove', ev => {
    if (!drag || ev.pointerId !== drag.id) return; const e = E(), s = e.stops[drag.i];
    if (!drag.moved && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 4) return; drag.moved = true;
    drag.off = e.stops.length > 2 && Math.abs(ev.clientY - drag.y) > 46;
    s.p = rampX(ev); const h = $('hds').querySelector(`[data-i="${drag.i}"]`); if (h) { h.style.left = s.p * 100 + '%'; h.classList.toggle('off', drag.off); }
    live(); if (pickerOpen()) place(h);
  });
  const end = ev => {
    if (!drag) return; const d = drag; drag = null;
    if (d.off) { removeStop(d.i); say('Stop removed'); return; }
    if (d.moved || d.added) { commit(); handles(); if (d.added && !d.moved) pick(d.i); return; }
    if (pickerOpen()) closePicker(); else pick(d.i);
  };
  w.addEventListener('pointerup', end); w.addEventListener('pointercancel', () => { drag = null; handles(); });
  w.addEventListener('contextmenu', ev => { const b = ev.target.closest('.hs'); if (b) { ev.preventDefault(); removeStop(+b.dataset.i); } });
  $('hds').addEventListener('keydown', ev => {
    const b = ev.target.closest('.hs'); if (!b) return; sel = +b.dataset.i; const s = E().stops[sel], d = ev.shiftKey ? .1 : .01;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { s.p = +cl(s.p + (ev.key === 'ArrowLeft' ? -d : d)).toFixed(4); ev.preventDefault(); }
    else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); removeStop(sel); return; }
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(sel); return; } else return;
    commit(); handles(); live(); $('hds').querySelector(`[data-i="${sel}"]`).focus();
  });
  $('flip').onclick = () => { E().stops.forEach(s => s.p = +(1 - s.p).toFixed(4)); commit(); render(); };
  $('even').onclick = () => { sorted(E().stops).forEach((s, i, a) => s.p = +(i / (a.length - 1)).toFixed(4)); commit(); render(); };
  $('interp').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; E().interp = b.dataset.v; commit(); render(); };
  $('space').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; E().space = b.dataset.v; commit(); render(); };
  $('hex').onchange = ev => { const v = okHex(ev.target.value); if (!v) { fields(); return; } E().stops[sel].c = v; commit(); render(); };
  $('sw').onclick = () => pickerOpen() ? closePicker() : pick(sel, $('sw'));
  posS = scrub({ label: 'position', min: 0, max: 1, step: .001, get: () => E().stops[sel]?.p ?? 0, set: (v, f) => { E().stops[sel].p = v; handles(); live(); if (f) commit(); } });
  $('posw').appendChild(posS);
}

// ---------- name and tags ----------
function wireMeta() {
  $('nm').oninput = ev => { E().name = ev.target.value; E().nameAuto = false; $('nm').classList.remove('auto'); out(); };
  $('nm').onchange = () => commit();
  $('nmd').onclick = () => { const e = E(); e.nameSeed = (e.nameSeed || 1) + 1; e.name = autoName(e, e.nameSeed); e.nameAuto = true; commit(); nameUI(); out(); };
  $('tagd').onclick = () => { const e = E(); e.tagSeed = (e.tagSeed || 1) + 1; commit(); tagsUI(); out(); };
  const add = () => { const t = parseTags($('tagi').value); if (!t.length) return; E().tags = [...new Set([...E().tags, ...t])]; $('tagi').value = ''; commit(); tagsUI(); out(); };
  $('tagi').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ',') { ev.preventDefault(); add(); } });
  $('tagi').addEventListener('blur', add);
  $('tagl').onclick = ev => { const r = ev.target.closest('[data-rm]'), k = ev.target.closest('[data-keep]'); if (r) E().tags = E().tags.filter(t => t !== r.dataset.rm); else if (k) E().tags = [...E().tags, k.dataset.keep]; else return; commit(); tagsUI(); out(); };
}

// ---------- grade stack ----------
const fxOf = k => E().grade.fx.find(f => f.k === k);
const fxSet = final => { live(); if (final) commit(); };
let widgets = [];
function fxUI() {
  const e = E(), box = $('fx'); box.innerHTML = ''; widgets = [];
  $('grON').setAttribute('aria-checked', e.grade.on); box.classList.toggle('dim', !e.grade.on);
  for (const d of FX) {
    const f = fxOf(d.k), row = document.createElement('div'); row.className = 'fxr' + (f.on ? ' on' : '');
    row.innerHTML = `<div class="fxh"><button class="tog" role="switch" aria-checked="${f.on}" aria-label="${d.label} on" data-t="${d.k}"></button><span class="mono">${d.label}</span><span class="grow sl"></span>${d.noAlong ? '' : `<button class="ico al" aria-pressed="${!!f.along}" title="Shape the amount along the gradient with a curve" aria-label="Curve along the gradient" data-al="${d.k}">⌇</button>`}</div>`;
    if (f.on) {
      row.querySelector('.sl').appendChild(scrub({ label: d.k === 'curves' ? 'mix' : 'amount', min: d.min, max: d.max, step: d.step, unit: d.unit || '', def: d.def ?? 0, get: () => fxOf(d.k).v, set: (v, fin) => { fxOf(d.k).v = v; fxSet(fin); } }));
      if (d.curve) { const c = document.createElement('div'); row.appendChild(c); widgets.push(curveWidget(c, { label: 'tone curve', get: () => fxOf(d.k).curve, set: (_, fin) => fxSet(fin), paint: toneBack })); }
      if (f.along) { const c = document.createElement('div'); c.className = 'along'; row.appendChild(c); widgets.push(curveWidget(c, { label: d.label + ' along the gradient', get: () => fxOf(d.k).along, set: (_, fin) => fxSet(fin), paint: rampBack })); }
    }
    box.appendChild(row);
  }
}
function toneBack(x, w, h, P) { const g = x.createLinearGradient(P, 0, w - P, 0); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); x.globalAlpha = .25; x.fillStyle = g; x.fillRect(P, h - P - 6, w - 2 * P, 6); x.globalAlpha = 1; }
function rampBack(x, w, h, P) { const f = sampler(E()), g = x.createLinearGradient(P, 0, w - P, 0); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, r2h(f(i / 16))); x.globalAlpha = .55; x.fillStyle = g; x.fillRect(P, P, w - 2 * P, h - 2 * P); x.globalAlpha = 1; }
function wireGrade() {
  $('fx').addEventListener('click', ev => {
    const t = ev.target.closest('[data-t]'), a = ev.target.closest('[data-al]');
    if (t) { const f = fxOf(t.dataset.t); f.on = !f.on; if (f.on && !E().grade.on) E().grade.on = true; }
    else if (a) { const f = fxOf(a.dataset.al); f.along = f.along ? null : mk('flat'); if (f.along) f.on = true; } else return;
    commit(); fxUI(); live();
  });
  $('grON').onclick = () => { E().grade.on = !E().grade.on; commit(); fxUI(); live(); };
  $('grReset').onclick = () => { E().grade = newGrade(); commit(); fxUI(); live(); say('Grade reset'); };
  const cmp = on => { comparing = on; $('grCmp').setAttribute('aria-pressed', on); drawRamp(); hooks.viewer(true); };
  $('grCmp').addEventListener('pointerdown', () => cmp(true)); ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => $('grCmp').addEventListener(k, () => comparing && cmp(false)));
}

// ---------- save and export ----------
export function save(asNew) {
  const e = E(); if (!e.name.trim()) { e.name = autoName(e, e.nameSeed || 1); e.nameAuto = true; }
  const own = !asNew && isMine(); if (!own) e.id = uid();
  const prev = S.mine.find(g => g.id === e.id), g = { id: e.id, name: e.name.trim(), nameAuto: !!e.nameAuto, nameSeed: e.nameSeed || 1, tags: e.tags, tagSeed: e.tagSeed || 1, interp: e.interp, space: e.space, stops: sorted(e.stops).map(s => ({ p: s.p, c: s.c })), grade: JSON.parse(JSON.stringify(e.grade)), src: prev?.src || e.src || '', t: prev?.t || Date.now() };
  S.mine = [g, ...S.mine.filter(x => x.id !== g.id)]; commit(true); render(); hooks.lib(); say(own ? 'Updated ' + g.name : 'Saved ' + g.name); return g;
}
export function initEditor() {
  if (!S.ed) { S.ed = blank(); S.ed.name = autoName(S.ed, 1); }
  wireRamp(); wireMeta(); wireGrade();
  $('save').onclick = () => save(false); $('saven').onclick = () => save(true);
  $('tabs').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; tab = b.dataset.v; seg($('tabs'), tab); out(); };
  $('copy').onclick = () => copyText($('out').textContent, 'Copied ' + tab);
  new ResizeObserver(() => { drawRamp(); widgets.forEach(w => w.draw()); }).observe($('ramp'));
}
