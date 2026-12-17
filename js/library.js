// The collection: views, collections with their own order, sorting, filters, stars, preview, triage, duplicates and import.
import { cl, h2r, r2h, okHex, sorted } from './color.js';
import { css, hexlab, newGrade } from './grade.js';
import { measure, buckets, likeness, autoName, BUCKETS } from './auto.js';
import { PRE } from './presets.js';
import { S, commit, uid, norm, saveSettings } from './store.js';
import { $, esc, say, scrub, sheet, copyText, download, ask } from './ui.js';
import { load as loadEd, save as saveEd, isMine, allTags, hooks } from './editor.js';

const PREN = PRE.map(norm);
const L = { view: 'all', q: '', sort: 'new', dir: 1, hue: 0, minSt: 0, filt: '' };
Object.assign(L, JSON.parse(localStorage.getItem('gc-libview') || '{}'));
const keepView = () => { try { localStorage.setItem('gc-libview', JSON.stringify({ view: L.view, sort: L.sort, dir: L.dir, hue: L.hue, minSt: L.minSt })); } catch { } };
export const all = () => [...S.mine, ...PREN];
export const find = id => S.mine.find(g => g.id === id) || PREN.find(g => g.id === id);
const own = g => S.mine.includes(g);
const col = () => L.view.startsWith('c:') ? S.cols.find(c => c.id === L.view.slice(2)) : null;
const tagsOf = g => { const t = allTags(g); return [...t.own, ...t.auto]; };

export function list() {
  const c = col(); let a = c ? c.ids.map(find).filter(Boolean) : L.view === 'mine' ? S.mine : L.view === 'pre' ? PREN : L.view === 'starred' ? all().filter(g => S.stars[g.id]) : all();
  const q = L.q.trim().toLowerCase().replace(/^#/, '');
  a = a.filter(g => (S.stars[g.id] || 0) >= L.minSt && (!L.filt || tagsOf(g).includes(L.filt)) && (!q || g.name.toLowerCase().includes(q) || tagsOf(g).some(t => t.includes(q)) || g.stops.some(s => s.c.toLowerCase().includes(q))));
  const s = L.sort, M = measure, key = {
    new: g => own(g) ? -(g.t || 0) : 1e15 + PREN.indexOf(g), custom: null, stars: g => -(S.stars[g.id] || 0), warm: g => -M(g).warmth, light: g => -M(g).meanL, sat: g => -M(g).meanC, contrast: g => -M(g).contrast,
    hue: g => M(g).chromatic ? (M(g).hue - L.hue + 360) % 360 : 1e3 + M(g).meanL, like: g => likeness(g, S.ed),
  }[s];
  if (key) { const k = new Map(a.map(g => [g, key(g)])); a = [...a].sort((x, y) => (k.get(x) - k.get(y)) * L.dir); } else if (s === 'custom' && L.dir < 0) a = [...a].reverse();
  return a;
}
const starRow = (g, big) => { const n = S.stars[g.id] || 0; return `<div class="stars${big ? ' big' : ''}" role="group" aria-label="Rating ${n ? n + ' of 5' : 'none'}">${[1, 2, 3, 4, 5].map(k => `<button class="st${k <= n ? ' on' : ''}" data-star="${k}" data-sid="${esc(g.id)}" aria-label="${k === n ? 'Clear rating' : 'Rate ' + k}">★</button>`).join('')}</div>`; };
const tile = (g, drag) => { const t = allTags(g); return `<div class="it" data-id="${esc(g.id)}">
  <button class="gr" data-load="${esc(g.id)}" style="background:${css(g)}" aria-label="Load ${esc(g.name)}"></button>
  <div class="meta"><span class="nm${g.nameAuto ? ' auto' : ''}">${esc(g.name)}</span><span class="tg">${t.own.map(x => `<i>#${esc(x)}</i>`).join(' ')} ${t.auto.slice(0, 3).map(x => `<i class="auto">#${esc(x)}</i>`).join(' ')}</span></div>
  <div class="acts">${starRow(g)}<span class="grow"></span>${drag ? `<button class="ico hd" data-hd aria-label="Move ${esc(g.name)}. Arrow keys move it" title="Drag to reorder">⠿</button>` : ''}<button class="ico" data-addc="${esc(g.id)}" title="Add to a collection" aria-label="Add ${esc(g.name)} to a collection">+</button>${col() ? `<button class="ico" data-out="${esc(g.id)}" title="Remove from this collection" aria-label="Remove from collection">−</button>` : ''}${own(g) ? `<button class="ico danger" data-del="${esc(g.id)}" title="Delete" aria-label="Delete ${esc(g.name)}">×</button>` : ''}</div></div>`; };

let hueS;
export function render() {
  const c = col(); if (L.view.startsWith('c:') && !c) L.view = 'all';
  const counts = { all: all().length, mine: S.mine.length, pre: PREN.length, starred: all().filter(g => S.stars[g.id]).length };
  $('views').innerHTML = [['all', 'all'], ['mine', 'yours'], ['pre', 'presets'], ['starred', '★ starred']].map(([v, l]) => `<button class="chip" data-view="${v}" aria-pressed="${L.view === v}">${l} <small>${counts[v]}</small></button>`).join('')
    + S.cols.map(x => `<button class="chip col" data-view="c:${esc(x.id)}" aria-pressed="${L.view === 'c:' + x.id}">▤ ${esc(x.name)} <small>${x.ids.length}</small></button>`).join('') + `<button class="chip ghost" id="newcol">+ new collection</button>`;
  $('colbar').hidden = !c;
  $('sort').value = L.sort; $('sort').querySelector('[value=custom]').disabled = !c; $('minst').value = L.minSt; $('huew').hidden = L.sort !== 'hue'; hueS?.sync();
  const pool = all(), b = BUCKETS.map(x => x.label), ownT = [...new Set(pool.flatMap(g => g.tags || []))].sort();
  $('filt').innerHTML = b.map(t => `<button class="chip auto" data-f="${t}" aria-pressed="${L.filt === t}">#${t}</button>`).join('') + ownT.map(t => `<button class="chip own" data-f="${esc(t)}" aria-pressed="${L.filt === t}">#${esc(t)}</button>`).join('');
  const a = list(), drag = !!c && L.sort === 'custom' && L.dir > 0; shown = a;
  $('grid').innerHTML = a.length ? a.map(g => tile(g, drag)).join('') : `<p class="note">${c ? 'This collection is empty. Use + on any gradient, or A in triage, to add to it.' : 'Nothing matches.'}</p>`;
  $('n').textContent = a.length + ' shown'; if (!$('pvw').hidden) pvDraw(); if (!$('tri').hidden) trDraw();
}
let shown = [];

// ---------- collections ----------
function newCol(name) { const c = { id: uid(), name: name || 'Collection ' + (S.cols.length + 1), ids: [] }; S.cols.push(c); return c; }
let menu = null;
export function openColMenu(ids, anchor, then) {
  if (!ids.length) return; menu = { ids, i: 0, then }; const m = $('colm'); m.hidden = false; colMenuDraw();
  const r = anchor?.getBoundingClientRect(); if (r && innerWidth > 700) { m.style.left = cl(r.left, 8, innerWidth - m.offsetWidth - 8) + 'px'; m.style.top = cl(r.bottom + 6, 8, innerHeight - m.offsetHeight - 8) + 'px'; m.classList.remove('sheet'); } else { m.style.left = m.style.top = ''; m.classList.add('sheet'); }
  if (!S.cols.length) $('colnew').focus(); else $('coll').focus();
}
function colMenuDraw() {
  const id = menu.ids[0]; $('coll').tabIndex = 0;
  $('coll').innerHTML = S.cols.length ? S.cols.map((c, i) => `<div role="option" class="opt${i === menu.i ? ' cur' : ''}" data-ci="${i}" aria-selected="${c.ids.includes(id)}"><span class="ck">${c.ids.includes(id) ? '✓' : ''}</span>${esc(c.name)}<small>${c.ids.length}</small></div>`).join('') : '<p class="note">No collections yet. Name one below.</p>';
}
function toggleIn(c) { const id = menu.ids[0], has = c.ids.includes(id); menu.ids.forEach(x => { c.ids = c.ids.filter(y => y !== x); if (!has) c.ids.push(x); }); commit(true); colMenuDraw(); render(); say((has ? 'Removed from ' : 'Added to ') + c.name); menu.then?.(); }
export const colMenuOpen = () => !$('colm').hidden;
export function colMenuKey(e) {
  if (!menu || $('colm').hidden) return false; if (e.target === $('colnew')) { if (e.key === 'Escape') { closeColMenu(); return true; } return false; }
  if (e.key === 'ArrowDown') menu.i = Math.min(menu.i + 1, S.cols.length - 1); else if (e.key === 'ArrowUp') menu.i = Math.max(menu.i - 1, 0);
  else if (e.key === 'Enter') { if (S.cols[menu.i]) toggleIn(S.cols[menu.i]); return true; } else if (e.key === 'Escape') { closeColMenu(); return true; } else return false;
  colMenuDraw(); return true;
}
export function closeColMenu() { $('colm').hidden = true; menu = null; }
// a gradient the menu can file: unsaved editor work is saved first
const edId = () => (isMine() || PREN.some(g => g.id === S.ed.id)) ? S.ed.id : saveEd(false).id;

// ---------- reorder inside a collection ----------
function applyOrder(ids) { const c = col(), full = [...c.ids], vis = new Set(ids), slots = full.map((id, i) => vis.has(id) ? i : -1).filter(i => i >= 0); slots.forEach((s, k) => full[s] = ids[k]); c.ids = full; commit(true); render(); }
const visIds = () => [...$('grid').querySelectorAll('.it')].map(x => x.dataset.id);
let rd = null;
function wireReorder() {
  const gr = $('grid');
  gr.addEventListener('pointerdown', e => { const h = e.target.closest('[data-hd]'); if (!h || e.button) return; e.preventDefault(); const it = h.closest('.it'); rd = { it, start: visIds().join() }; it.classList.add('lift'); gr.setPointerCapture(e.pointerId); });
  gr.addEventListener('pointermove', e => {
    if (!rd) return; let best = null, bd = 1e9, after = false;
    for (const x of gr.querySelectorAll('.it')) { const r = x.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); if (d < bd) { bd = d; best = x; after = e.clientX > r.left + r.width / 2; } }
    if (best && best !== rd.it) gr.insertBefore(rd.it, after ? best.nextSibling : best);
    if (e.clientY < 60) scrollBy(0, -12); else if (e.clientY > innerHeight - 60) scrollBy(0, 12);
  });
  const end = () => { if (!rd) return; const ch = visIds().join() !== rd.start; rd.it.classList.remove('lift'); rd = null; if (ch) { applyOrder(visIds()); say('Order saved'); } };
  gr.addEventListener('pointerup', end); gr.addEventListener('pointercancel', end);
  gr.addEventListener('keydown', e => { const h = e.target.closest('[data-hd]'); if (!h) return; const ids = visIds(), id = h.closest('.it').dataset.id, i = ids.indexOf(id); let j = i;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = i - 1; else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = i + 1; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = ids.length - 1; else return;
    e.preventDefault(); j = cl(j, 0, ids.length - 1); if (j === i) return; ids.splice(i, 1); ids.splice(j, 0, id); applyOrder(ids); requestAnimationFrame(() => $('grid').querySelector(`.it[data-id="${CSS.escape(id)}"] [data-hd]`)?.focus()); });
}
function rate(id, k) { if (S.stars[id] === k || !k) delete S.stars[id]; else S.stars[id] = k; commit(true); render(); }
function del(id) { S.mine = S.mine.filter(g => g.id !== id); S.cols.forEach(c => c.ids = c.ids.filter(x => x !== id)); delete S.stars[id]; commit(true); render(); say('Deleted. Ctrl+Z brings it back'); }
const colJSON = c => JSON.stringify(c.ids.map(find).filter(Boolean).map(g => hexlab(g, tagsOf(g))), null, 2);

// ---------- full screen preview ----------
let pvPage = 0;
function pvGrid() { const w = innerWidth, h = innerHeight, c = w >= 900 ? 3 : 2, r = w < 560 ? 3 : h >= 820 ? 5 : 4; return [c, r]; }
function pvDraw() {
  const [c, r] = pvGrid(), per = c * r, pages = Math.max(1, Math.ceil(shown.length / per)), dir = S.settings.previewDir === 'vertical' ? '180deg' : '90deg'; pvPage = cl(pvPage, 0, pages - 1);
  const g = $('pvg'); g.style.setProperty('--c', c); g.style.setProperty('--r', r);
  g.innerHTML = shown.length ? shown.slice(pvPage * per, pvPage * per + per).map(x => `<button class="pt" data-load="${esc(x.id)}" style="background:${css(x, dir)}" aria-label="Load ${esc(x.name)}"><span>${esc(x.name)}${S.stars[x.id] ? ' · ' + '★'.repeat(S.stars[x.id]) : ''}</span></button>`).join('') : '<p class="note">Nothing matches.</p>';
  $('pvn').textContent = `${pvPage + 1} / ${pages}`; $('pvp').disabled = pvPage < 1; $('pvnx').disabled = pvPage >= pages - 1;
}
const pvGo = d => { pvPage += d; pvDraw(); };
let fsOwner = null;
function full(el) { fsOwner = el; if (document.fullscreenEnabled && !document.fullscreenElement && innerWidth > 700) el.requestFullscreen?.().catch(() => { }); }
function unfull() { fsOwner = null; if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { }); }
export function pvOpen() { pvPage = 0; $('pvw').hidden = false; document.body.classList.add('lock'); pvDraw(); full($('pvw')); }
export function pvClose() { if ($('pvw').hidden) return; $('pvw').hidden = true; document.body.classList.remove('lock'); unfull(); }
function swipe(el, fn) {
  let s = null; el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') s = { x: e.clientX, y: e.clientY, id: e.pointerId }; el._sw = false; });
  el.addEventListener('pointerup', e => { if (!s || e.pointerId !== s.id) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; s = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 50) return; el._sw = true; fn((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1); });
  el.addEventListener('pointercancel', () => s = null);
}

// ---------- triage ----------
let tr = 0;
function trDraw() {
  const g = shown[tr]; $('trn').textContent = shown.length ? `${tr + 1} / ${shown.length}` : '0'; $('trp').disabled = tr < 1; $('trnx').disabled = tr >= shown.length - 1;
  if (!g) { $('trg').style.background = 'var(--panel)'; $('trname').textContent = 'Nothing to triage'; $('trst').innerHTML = ''; $('trtags').innerHTML = ''; return; }
  $('trg').style.background = css(g, innerWidth > innerHeight ? '90deg' : '180deg'); $('trname').textContent = g.name; $('trname').classList.toggle('auto', !!g.nameAuto);
  $('trst').innerHTML = starRow(g, true); const t = allTags(g); $('trtags').innerHTML = t.own.map(x => `<span class="chip own">#${esc(x)}</span>`).join('') + t.auto.map(x => `<span class="chip auto">#${esc(x)}</span>`).join('') + S.cols.filter(c => c.ids.includes(g.id)).map(c => `<span class="chip col">▤ ${esc(c.name)}</span>`).join('');
}
const trGo = d => { tr = cl(tr + d, 0, Math.max(0, shown.length - 1)); trDraw(); };
export function trOpen() { tr = 0; $('tri').hidden = false; document.body.classList.add('lock'); trDraw(); full($('tri')); }
export function trClose() { if ($('tri').hidden) return; closeColMenu(); $('tri').hidden = true; document.body.classList.remove('lock'); unfull(); }
export function trKey(e) {
  if ($('tri').hidden) return false; if (colMenuKey(e)) return true; const g = shown[tr];
  if (e.key === 'ArrowRight' || e.key === ' ') trGo(1); else if (e.key === 'ArrowLeft') trGo(-1); else if (/^[1-5]$/.test(e.key) && g) { rate(g.id, +e.key); }
  else if ((e.key === '`' || e.key === '~' || e.key === '0') && g) rate(g.id, 0); else if ((e.key === 'a' || e.key === 'A') && g) openColMenu([g.id], $('tra'), trDraw);
  else if ((e.key === 'e' || e.key === 'E') && g) { loadEd(g, own(g)); trClose(); } else if (e.key === 'Escape') trClose(); else return false; return true;
}
export const pvKey = e => { if ($('pvw').hidden) return false; if (e.key === 'Escape') pvClose(); else if (['ArrowRight', 'PageDown', ']'].includes(e.key)) pvGo(1); else if (['ArrowLeft', 'PageUp', '['].includes(e.key)) pvGo(-1); else if (e.key === 'l' || e.key === 'L') $('pvl').click(); else return false; return true; };

// ---------- duplicates ----------
let dupT = .02;
function dupFind() {
  const a = all(), n = a.length, p = a.map((_, i) => i), f = i => p[i] === i ? i : (p[i] = f(p[i]));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (likeness(a[i], a[j]) < dupT) p[f(i)] = f(j);
  const G = new Map(); a.forEach((g, i) => { const r = f(i); G.set(r, [...(G.get(r) || []), g]); }); return [...G.values()].filter(x => x.length > 1);
}
function dupDraw() {
  const gs = dupFind();
  $('dupl').innerHTML = gs.length ? gs.map(gr => `<div class="dg">${gr.map(g => `<div class="dr"><span class="sw2" style="background:${css(g)}"></span><span class="nm${g.nameAuto ? ' auto' : ''}">${esc(g.name)}</span>${S.stars[g.id] ? `<span class="note">${'★'.repeat(S.stars[g.id])}</span>` : ''}<button data-load="${esc(g.id)}">open</button>${own(g) ? `<button class="danger" data-ddel="${esc(g.id)}">delete</button>` : '<span class="note">preset</span>'}</div>`).join('')}</div>`).join('') : '<p class="note">No near-duplicates at this threshold.</p>';
}

// ---------- import ----------
const toks = t => { const o = []; let d = 0, s = ''; for (const ch of t) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { o.push(s.trim()); s = ''; } else s += ch; } if (s.trim()) o.push(s.trim()); return o; };
function colorOf(s) { const h = s.match(/#([0-9a-f]{3}|[0-9a-f]{6})(?:[0-9a-f]{2})?\b/i); if (h) return okHex(h[1]); const r = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i); if (r) return r2h([r[1], r[2], r[3]].map(v => v / 255)); return null; }
function cssGrad(body) {
  const parts = toks(body), stops = []; let space = 'srgb';
  for (const p of parts) { if (/^(to |[-\d.]+(deg|turn|rad)|in )/i.test(p)) { if (/in oklab/i.test(p)) space = 'oklab'; continue; } const c = colorOf(p); if (!c) continue; const m = p.match(/(-?[\d.]+)%/); stops.push({ p: m ? cl(parseFloat(m[1]) / 100) : null, c }); }
  if (stops.length < 2) return null; stops.forEach((s, i) => { if (s.p == null) s.p = i / (stops.length - 1); }); return { stops, space };
}
async function parse(text) {
  const out = [], push = (stops, extra = {}) => { if (stops.length > 1) out.push({ stops, ...extra }); };
  try { const j = JSON.parse(text), arr = Array.isArray(j) ? j : [j];
    for (const g of arr) { const st = (g.stops || []).map(s => ({ p: s.pos ?? s.position ?? s.p, c: okHex(String(s.color ?? s.c).slice(0, 7)) })).filter(s => s.c && typeof s.p === 'number'); push(st, { name: g.name, tags: Array.isArray(g.tags) ? g.tags : [], interp: g.interpolation || g.interp, space: g.space }); }
    return { out, notes: [] };
  } catch { }
  const notes = []; let rest = text;
  for (const m of text.matchAll(/(?:repeating-)?linear-gradient\(/gi)) { let d = 1, i = m.index + m[0].length; const s = i; while (i < text.length && d) { if (text[i] === '(') d++; else if (text[i] === ')') d--; i++; } const g = cssGrad(text.slice(s, i - 1)); if (g) push(g.stops, { space: g.space }); rest = rest.replace(text.slice(m.index, i), ' '); }
  let run = [];
  for (const line of rest.split(/\n/)) {
    const l = line.trim(); if (!l) { push(run); run = []; continue; }
    const co = l.match(/coolors\.co\/(?:palette\/)?([0-9a-f-]{6,})/i); if (co) { push(co[1].split('-').filter(x => /^[0-9a-f]{6}$/i.test(x)).map((h, i, a) => ({ p: i / (a.length - 1), c: okHex(h) })), { tags: ['coolors'] }); continue; }
    if (/color\.adobe\.com/i.test(l)) { notes.push('Adobe Color links cannot be read from the browser. Open the theme, copy its hex codes and paste them here.'); continue; }
    const hx = [...l.matchAll(/#?\b([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(m => okHex(m[1])).filter(Boolean);
    if (hx.length > 1) { push(run); run = []; push(hx.map((c, i) => ({ p: i / (hx.length - 1), c }))); } else if (hx.length === 1) run.push(hx[0]);
  }
  if (run.length) push(run.map((c, i) => ({ p: i / (run.length - 1), c })));
  out.forEach(g => { if (g.stops.every(s => typeof s === 'string')) g.stops = g.stops.map((c, i, a) => ({ p: i / (a.length - 1), c })); });
  return { out, notes };
}
async function doImport() {
  const { out, notes } = await parse($('impt').value); if (!out.length) { $('impn').textContent = notes[0] || 'Found no gradients in that text.'; return; }
  const c = col(), t = Date.now();
  const gs = out.map((x, i) => { const g = norm({ id: uid() + i, name: '', nameAuto: true, nameSeed: 1, tags: x.tags || [], tagSeed: 1, interp: ['linear', 'ease', 'cardinal', 'bspline', 'constant'].includes(x.interp) ? x.interp : 'linear', space: ['oklab', 'srgb', 'linear'].includes(x.space) ? x.space : 'oklab', stops: sorted(x.stops), grade: newGrade(), src: 'import', t: t - i }); if (x.name) { g.name = x.name; g.nameAuto = false; } else g.name = autoName(g, 1); return g; });
  S.mine = [...gs, ...S.mine]; if (c) c.ids.push(...gs.map(g => g.id)); commit(true); render();
  $('impn').textContent = `Imported ${gs.length}${c ? ' into ' + c.name : ''}.` + (notes[0] ? ' ' + notes[0] : ''); $('impt').value = ''; say(`Imported ${gs.length} gradient${gs.length > 1 ? 's' : ''}`);
}

export function initLibrary() {
  hooks.lib = render;
  hueS = scrub({ label: 'start', min: 0, max: 360, step: 1, unit: '°', get: () => L.hue, set: (v, f) => { L.hue = v; render(); if (f) keepView(); } }); $('huew').appendChild(hueS);
  $('q').oninput = e => { L.q = e.target.value; render(); };
  $('sort').onchange = e => { L.sort = e.target.value; L.dir = 1; keepView(); render(); if (L.sort === 'like') say('Sorted by likeness to the gradient in the editor'); };
  $('sdir').onclick = () => { L.dir *= -1; keepView(); render(); };
  $('minst').onchange = e => { L.minSt = +e.target.value; keepView(); render(); };
  $('views').onclick = async e => { if (e.target.closest('#newcol')) { const n = await ask('Name the new collection', '', 'create'); if (n === null) return; const c = newCol(n); commit(true); L.view = 'c:' + c.id; L.sort = 'custom'; keepView(); render(); return; }
    const b = e.target.closest('[data-view]'); if (!b) return; L.view = b.dataset.view; L.sort = L.view.startsWith('c:') ? 'custom' : L.sort === 'custom' ? 'new' : L.sort; L.dir = 1; keepView(); render(); };
  $('filt').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; L.filt = L.filt === b.dataset.f ? '' : b.dataset.f; render(); };
  $('colren').onclick = async () => { const c = col(), n = await ask('Rename collection', c.name, 'rename'); if (n) { c.name = n; commit(true); render(); } };
  $('coldel').onclick = async () => { const c = col(); if (!await ask(`Delete the collection "${c.name}"? The gradients stay in your library.`, null, 'delete')) return; S.cols = S.cols.filter(x => x !== c); L.view = 'all'; commit(true); render(); say('Collection deleted. Ctrl+Z brings it back'); };
  $('colexp').onclick = () => { const c = col(); download(c.name.replace(/[^\w -]/g, '') + '.hexlab.json', colJSON(c)); };
  $('colcopy').onclick = () => copyText(colJSON(col()), 'Copied HexLab JSON');
  document.addEventListener('click', e => {
    const l = e.target.closest('[data-load]'); if (l) { if (l.closest('#pvw') && $('pvw')._sw) { $('pvw')._sw = false; return; } const g = find(l.dataset.load); if (g) { loadEd(g, own(g)); pvClose(); if (l.closest('#dup')) sheet('dup', false); say('Loaded ' + g.name); if (!l.closest('#lib')) document.getElementById('editor').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } return; }
    const s = e.target.closest('[data-star]'); if (s) { rate(s.dataset.sid, S.stars[s.dataset.sid] === +s.dataset.star ? 0 : +s.dataset.star); return; }
    const a = e.target.closest('[data-addc]'); if (a) { openColMenu([a.dataset.addc], a); return; }
    const o = e.target.closest('[data-out]'); if (o) { const c = col(); c.ids = c.ids.filter(x => x !== o.dataset.out); commit(true); render(); say('Removed from ' + c.name); return; }
    const d = e.target.closest('[data-del]'); if (d) { del(d.dataset.del); return; }
    const dd = e.target.closest('[data-ddel]'); if (dd) { del(dd.dataset.ddel); dupDraw(); return; }
    const ci = e.target.closest('[data-ci]'); if (ci) { menu.i = +ci.dataset.ci; toggleIn(S.cols[menu.i]); return; }
    if (!$('colm').hidden && !e.target.closest('#colm') && !e.target.closest('[data-addc],#addc,#tra')) closeColMenu();
  });
  $('colnewb').onclick = () => { const n = $('colnew').value.trim(); if (!n) return; const c = newCol(n); $('colnew').value = ''; menu.i = S.cols.length - 1; toggleIn(c); };
  $('colnew').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('colnewb').click(); } });
  $('addc').onclick = e => openColMenu([edId()], e.currentTarget);
  wireReorder();
  // preview
  $('pvb').onclick = pvOpen; $('pvx').onclick = pvClose; $('pvp').onclick = () => pvGo(-1); $('pvnx').onclick = () => pvGo(1);
  $('pvl').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $('pvw').classList.toggle('nol', !on); };
  $('pvd').onclick = () => { S.settings.previewDir = S.settings.previewDir === 'vertical' ? 'horizontal' : 'vertical'; saveSettings(); pvDraw(); };
  swipe($('pvw'), pvGo); swipe($('trg'), trGo);
  let wt = 0; $('pvw').addEventListener('wheel', e => { e.preventDefault(); const t = Date.now(); if (Math.abs(e.deltaY) < 20 || t - wt < 450) return; wt = t; pvGo(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  let fsEl = null; document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) { fsEl = document.fullscreenElement; return; } const was = fsEl; fsEl = null; if (was && was === fsOwner) { fsOwner = null; if (was.id === 'pvw') pvClose(); else trClose(); } });
  addEventListener('resize', () => { if (!$('pvw').hidden) pvDraw(); if (!$('tri').hidden) trDraw(); });
  // triage
  $('trib').onclick = trOpen; $('trx').onclick = trClose; $('trp').onclick = () => trGo(-1); $('trnx').onclick = () => trGo(1);
  $('tra').onclick = e => { const g = shown[tr]; if (g) openColMenu([g.id], e.currentTarget, trDraw); };
  $('tre').onclick = () => { const g = shown[tr]; if (g) { loadEd(g, own(g)); trClose(); } };
  // duplicates
  const dS = scrub({ label: 'threshold', min: .005, max: .08, step: .001, def: .02, fmt: v => v.toFixed(3), get: () => dupT, set: (v, f) => { dupT = v; if (f) dupDraw(); } });
  $('dupctl').append(dS); const dn = document.createElement('span'); dn.className = 'note'; dn.textContent = 'Lower finds only near-identical, higher finds look-alikes.'; $('dupctl').append(dn);
  $('dupb').onclick = () => { sheet('dup', true); dupDraw(); };
  // import
  $('impgo').onclick = doImport;
  $('impf').onchange = async e => { const f = e.target.files[0]; if (f) { $('impt').value = await f.text(); doImport(); } e.target.value = ''; };
}
