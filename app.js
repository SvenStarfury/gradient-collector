// Gradient collector: entry point. Plain ES modules, no build step.
import * as st from './js/store.js';
import { D, S, V, by, all, coll, isArch, isNew, no, label, snap, unsnap } from './js/store.js';
import { cl, r2h, unlch, okHex } from './js/color.js';
import { FXK, gradeActive, applied } from './js/grade.js';
import { parse, make, toHex, FORMATS, fileName, backupText, backupIn, download } from './js/io.js';
import * as im from './js/image.js';
import { $, $$, put, say, copyText, ask, down } from './js/ui.js';
import * as vw from './js/views.js';
import * as bd from './js/builder.js';
import { gaps, picked, startFor } from './js/gaps.js';
import { same, twins, once } from './js/auto.js';
import { byHue, byMix, view, lined, mixed, shuffle, part, fillFor, hueName } from './js/hue.js';

const app = $('#app'), root = document.documentElement;

/* ---- draw ---- */
function settle() { // keeps the selection on something that exists
  if (!by(S.sel)) S.sel = vw.shown()[0]?.id || all().find(g => !isArch(g.id))?.id || ''; S.cmp = S.cmp.filter(id => by(id) && !isArch(id));
  if (S.scene === 'build' && !by(S.sel)) S.scene = 'catalog'; if (S.scene === 'full' && !by(S.sel)) S.scene = 'catalog'; const g = by(S.sel); if (g) S.stop = cl(S.stop, 0, g.stops.length - 1);
}
function draw() {
  settle(); if (!dr) keepMix(); S.line = lined(); const s = S.scene; if (s !== 'add' && im.pic()) im.clear(); if (s !== 'build') bd.closeCurve(); root.dataset.theme = V.theme;
  put(app, vw.topBar() + (s === 'build' ? bd.builder() : s === 'cull' ? vw.cull() : s === 'compare' ? vw.compare() : s === 'gaps' ? gaps() : vw.catalog()) + (s === 'add' ? vw.addPanel() : s === 'export' ? vw.exportPanel() : s === 'full' ? vw.preview() : ''));
  for (const i of $$('input:not([type=file]),textarea', app)) { if (i === document.activeElement && i.id !== 'out') continue; const v = i.id === 'out' ? FORMATS[V.fmt].out(vw.exportIds()) : i.id === 'pb' ? S.paste : i.getAttribute('value') || ''; if (i.value !== v) i.value = v; }
  const c = $('#pic'), m = im.pic(); if (c && c._pic !== m) { c.getContext('2d').putImageData(m, 0, 0); c._pic = m; }
  bd.redrawCurve(); if (!dr) st.save();
}
// A collection seen in random order for the first time gets its shuffle here. After that it only follows what comes in and goes out.
function keepMix() { for (const c of D.colls) if (c.mix) c.mix = mixed(c); const c = coll(); if (byMix() && !c.mix?.length && c.ids.length) c.mix = shuffle(c.ids, c.ids); }
const show = id => requestAnimationFrame(() => $('.t.sel')?.scrollIntoView({ block: 'nearest' }));

/* ---- actions, named by data-a="name:argument:argument" ---- */
const cur = bd.cur, recent = c => { V.recent = [c, ...V.recent.filter(x => x !== c)].slice(0, 12); };
const from = () => { if (S.scene !== 'build') S.from = S.scene === 'gaps' ? 'gaps' : ''; }; // where Done goes back to
const opened = () => { S.rev = JSON.stringify(cur()); };
const build = id => { from(); S.sel = id; S.stop = 0; S.scene = 'build'; opened(); };
function added(ids) { S.sel = ids[0]; S.scene = 'catalog'; S.q = S.tag = ''; if (V.view === 'archive') V.view = 'all'; keep(); say(ids.length > 1 ? `Added ${ids.length} to New` : `${label(by(ids[0]))} is in New`); show(); }
const have = g => { const t = all().filter(x => same(x, g)); return (t.find(x => !isArch(x.id)) || t[0])?.id; }; // the one that looks the same, if any
// One gradient goes straight in. A list opens in Add, where it can also become a collection.
function arrive(list, text) { if (list.length < 2) return bring(list); S.paste = text; S.found = list; A.scene('add'); }
// Adds what the library doesn't have yet and jumps to the first one, new or not.
function bring(list) {
  const had = [], fresh = list.filter(g => { const id = have(g); if (id) had.push(id); return !id; });
  if (fresh.length) { added(st.add(fresh)); if (had.length) say(`Added ${fresh.length} to New. You already had ${had.length}`); return; }
  const id = had[0], away = isArch(id); S.sel = id; S.scene = 'catalog'; S.q = S.tag = ''; V.view = away ? 'archive' : 'all'; show();
  say(had.length > 1 ? `You already have all ${had.length}` : `You already have this one${away ? ', in the archive' : ''}`);
}
// An empty bar was clicked: a basic gradient of that color joins the collection, last in your order. Uses the one the library has, if any.
function fill(i) { const g = make(fillFor(i)), c = coll(); snap(); const id = have(g) || st.add([g])[0]; st.unarchive(id); c.ids.push(id); keep(); S.sel = id; S.bar = -1; show(); requestAnimationFrame(() => $('.slot.sel')?.scrollIntoView({ block: 'nearest' })); say(`${label(by(id))} fills ${i > 23 ? 'all grey' : hueName(i)}. W opens it in Build`); }
let asked = false; const keep = () => { if (!asked) { asked = true; navigator.storage?.persist?.().catch(() => { }); } }; // asks the browser not to clear the library
const byRank = () => { const L = lined(), r = id => { const i = L.indexOf(id); return i < 0 ? 1e6 : i; }; S.cmp.sort((a, b) => r(a) - r(b)); };
const near = () => (S.scene === 'gaps' ? picked() : S.scene === 'catalog' ? vw.groups().flatMap(f => f.list) : []).map(g => g.id);
// Undo and redo. When all that changed is a shuffle, it comes into view, so you can see what happened.
function travel(go) { const all = () => JSON.stringify(D, (k, v) => k === 'mix' ? undefined : v), a = all(), m = D.colls.map(c => String(c.mix)); if (!go()) return false; if (a === all()) { const c = D.colls.find((c, i) => String(c.mix) !== m[i]); if (c) { V.coll = c.id; V.order = 'random'; } } return true; }
const A = {
  none() { }, scene(x) { if (x === 'catalog' && (S.scene === 'build' || S.scene === 'full') && S.from) { x = S.from; S.from = ''; } else if (x === 'build' || x === 'full') from(); if (x === 'cull') vw.makeQueue(); if (x !== 'catalog' && V.view === 'archive' && x !== 'full' && x !== 'build') V.view = 'all'; if (x === 'build') { if (!cur()) return; S.stop = 0; opened(); } if (x === 'compare') { byRank(); if (S.cmp.length && !S.cmp.includes(S.sel)) S.sel = S.cmp[0]; } S.scene = x; },
  export() { S.scope = 'coll'; S.scene = 'export'; }, theme() { V.theme = V.theme === 'dark' ? 'light' : 'dark'; }, menu(x) { S.menu = S.open === x ? '' : x; },
  undo() { bd.closeCurve(); say(travel(st.undo) ? 'Undone' : 'Nothing to undo'); if (coll().id !== V.coll) V.coll = S.back || coll().id; byRank(); }, redo() { bd.closeCurve(); say(travel(st.redo) ? 'Redone' : 'Nothing to redo'); byRank(); },
  // catalog
  sel(id) { S.sel = id; }, view(x) { V.view = x; const L = vw.shown(); if (!L.some(g => g.id === S.sel)) S.sel = L[0]?.id || S.sel; }, group(x) { V.group = x; }, tag(...t) { t = t.join(':'); S.tag = S.tag === t ? '' : t; },
  star(id, k) { snap(); if (D.stars[id] === +k) delete D.stars[id]; else D.stars[id] = +k; },
  collect() { if (!cur()) return; const c = coll(), i = c.ids.indexOf(S.sel); snap(); if (i >= 0) { c.ids.splice(i, 1); say(`Taken out of ${c.name}`); } else { st.unarchive(S.sel); c.ids.push(S.sel); say(`Number ${lined().indexOf(S.sel) + 1} in ${c.name}${byHue() ? ' by hue, last in your order' : byMix() ? ', last until you shuffle again' : ''}`); } },
  arch() { if (!cur()) return; const L = near(), i = L.indexOf(S.sel), was = isArch(S.sel), next = L[i + 1] || L[i - 1]; snap(); if (was) st.unarchive(S.sel); else st.archive([S.sel]); say(was ? 'Back in the catalog' : 'Archived. Undo brings it back'); if (next) S.sel = next; show(); },
  remove() { if (!cur()) return; const L = near(), i = L.indexOf(S.sel), t = label(cur()); snap(); st.remove(S.sel); S.sel = L[i + 1] || L[i - 1] || ''; say(`Deleted ${t}. Undo brings it back`); show(); },
  dedupe() { const n = st.dedupe(twins(all().filter(g => !isArch(g.id)))); say(`Removed ${n} ${n > 1 ? 'duplicates' : 'duplicate'}. Undo brings ${n > 1 ? 'them' : 'it'} back`); },
  // color gaps
  gap(...k) { k = k.join(':'); const was = S.gap; S.gap = k; const L = picked(); if (k !== 'grey' && k !== 'brown' && L.length) { if (was === k) S.gap = ''; else if (!L.some(g => g.id === S.sel)) S.sel = L[0].id; return; }
    S.gap = ''; const [id] = st.add([make(startFor(k))]); keep(); build(id); S.stop = 1; if (V.scope === 'coll') say(`Space puts it in ${coll().name}`); }, gapscope(x) { V.scope = x; },
  mark() { const i = S.cmp.indexOf(S.sel); if (i >= 0) S.cmp.splice(i, 1); else if (!cur() || isArch(S.sel)) return; else if (S.cmp.length > 3) say('Four is the most you can compare'); else S.cmp.push(S.sel); }, clear() { S.cmp = []; if (S.scene === 'compare') S.scene = 'catalog'; }, uncmp(id) { S.cmp = S.cmp.filter(x => x !== id); },
  // collections
  sort(x) { const c = coll(); if (x === 'random' && byMix() && c.ids.length > 1) { snap(); c.mix = shuffle(c.ids, lined()); } V.order = x; },
  keepmix() { const c = coll(); if (!byMix()) return; snap(); c.ids = lined(); V.order = 'mine'; say('This is your order now. Undo brings the old one back'); }, bar(i) { if (!coll().ids.some(id => part(by(id)) === +i)) { fill(+i); return; } S.bar = S.bar === +i ? -1 : +i; if (S.bar >= 0) requestAnimationFrame(() => $('.slot:not(.off)')?.scrollIntoView({ block: 'nearest' })); },
  coll(id) { V.coll = id; S.bar = -1; }, async newcoll() { const n = await ask('New collection', '', 'create'); if (!n) return; snap(); const id = st.uid(); D.colls.push({ id, name: n, ids: [] }); V.coll = id; },
  async renamecoll() { const c = coll(), n = await ask('Rename collection', c.name, 'rename'); if (n) { snap(); coll().name = n; } }, delcoll() { if (D.colls.length < 2) return; const c = coll(); snap(); D.colls.splice(D.colls.indexOf(c), 1); V.coll = D.colls[0].id; say(`Deleted ${c.name}. Its gradients are still in the catalog`); },
  // cull and compare
  step(d) { S.at = cl(S.at + +d, 0, S.queue.length); const L = vw.cullIds(); if (L.length) S.sel = L.find(isNew) || L[0]; },
  rest() { const L = vw.cullIds().filter(isNew); if (L.length) { snap(); st.archive(L); say(`Archived ${L.length}. Undo brings ${L.length > 1 ? 'them' : 'it'} back`); } A.step(1); },
  lay(x) { V.lay = x; }, cmove(i, d) { moveCmp(+i, +i + +d); },
  // builder
  fresh() { const [id] = st.add([make(['#17181A', '#F1EFEA'])]); keep(); build(id); }, edit(id) { bd.closeCurve(); const s = S.scene; build(id); if (s === 'export') setTimeout(() => $('#nm')?.focus()); }, stop(i) { S.stop = +i; },
  addstop() { snap(); if (!bd.addStop(bd.widestGap())) say(`${bd.MAX} stops is the most`); }, delstop(i = S.stop) { snap(); bd.delStop(+i); },
  flip() { snap(); cur().stops.forEach(s => s.p = +(1 - s.p).toFixed(4)); }, even() { snap(); const o = bd.order(cur()); o.forEach((s, k) => cur().stops[s.i].p = +(k / (o.length - 1)).toFixed(4)); },
  blend(x) { snap(); cur().interp = x; }, space(x) { snap(); cur().space = x; }, mode(x) { V.mode = x; }, strip(x) { V.strip = x; }, roll() { S.roll++; }, name(...x) { snap(); cur().name = x.join(':'); }, untag(...t) { t = t.join(':'); snap(); cur().tags = cur().tags.filter(x => x !== t); },
  dup() { const [id] = st.add([{ ...structuredClone(cur()), name: '' }]), from = label(cur()); build(id); say(`${no(by(id))} is a copy. ${from} stays as it was`); }, revert() { snap(); D.g[S.sel] = JSON.parse(S.rev); S.stop = 0; },
  was() { const c = bd.wasColor(); snap(); cur().stops[S.stop].c = c; }, use(c) { snap(); cur().stops[S.stop].c = '#' + c; }, dice() { snap(); const c = r2h(unlch([.3 + Math.random() * .6, .05 + Math.random() * .15, Math.random() * 360])); cur().stops[S.stop].c = c; recent(c); }, copyhex() { const c = cur().stops[S.stop].c; copyText(c, `Copied ${c}`); },
  gradeon() { snap(); bd.effect('hue'); const g = cur().grade; g.on = !g.on; }, fxon(k) { snap(); const f = bd.effect(k); f.on = !f.on; cur().grade.on = true; if (k === 'curves' && f.on && !bd.curveOpen()) setTimeout(() => { bd.openCurve(k, $(`[data-a="curve:${k}"]`), draw); draw(); }); }, gradereset() { snap(); delete cur().grade; bd.closeCurve(); },
  gradeapply() {
    const g = cur(); if (!gradeActive(g)) return; bd.closeCurve(); snap(); const at = g.stops[S.stop].p, was = g.stops.length, o = applied(g, bd.MAX); g.stops = o.stops; g.interp = o.interp; g.space = o.space; delete g.grade;
    S.stop = o.stops.reduce((b, s, i) => Math.abs(s.p - at) < Math.abs(o.stops[b].p - at) ? i : b, 0); const more = o.stops.length - was; say(`Applied${more > 0 ? `, with ${more} more ${more > 1 ? 'stops' : 'stop'} to keep the look` : ''}${o.close ? '' : `. ${bd.MAX} stops can't match it exactly`}`);
  },
  curve(k) { bd.openCurve(k, $(`[data-a="curve:${k}"]`), draw); }, curveeven() { const k = bd.curveOpen(); snap(); bd.effect(k).along = null; bd.closeCurve(); }, curveclose() { bd.closeCurve(); },
  // add
  pic(d) { im.go(cl(im.I.at + +d, 0, im.I.pics.length - 1)); }, imode(x) { im.I.mode = x; }, imclear() { im.I[im.I.mode] = []; }, imadd() { const g = im.sample(), more = im.I.at < im.I.pics.length - 1; if (!g) return; bring([g]); if (more) { S.scene = 'add'; im.go(im.I.at + 1); } }, pasteadd() { if (!S.found.length) return; const f = S.found; S.paste = ''; S.found = []; bring(f); },
  async pastecoll() { // all of them in the order they came in, using the ones already here. One undo takes it all back
    const f = S.found; if (f.length < 2) return; const name = await ask('New collection', '', 'create'); if (!name) return; snap(); const old = f.map(have), fresh = st.add(f.filter((_, i) => !old[i])), had = new Set(old.filter(Boolean)).size;
    let k = 0; const ids = [...new Set(old.map(id => id || fresh[k++]))], id = st.uid(); ids.filter(isArch).forEach(st.unarchive); D.colls.push({ id, name, ids }); S.back = coll().id; A.coll(id);
    S.paste = ''; S.found = []; S.sel = ids[0]; S.scene = 'catalog'; S.q = S.tag = ''; keep(); show(); say(`${ids.length} in ${name}${had ? `. You already had ${had}` : ''}`);
  },
  // export and backup
  scope(x) { S.scope = x; }, fmt(x) { V.fmt = x; }, copy() { copyText(FORMATS[V.fmt].out(vw.exportIds()), 'Copied. Paste it anywhere', $('#out')); }, savefile() { download(fileName(S.scope === 'coll' ? coll().name : label(cur()), V.fmt), FORMATS[V.fmt].out(vw.exportIds())); },
  savebackup() { const d = new Date(), z = n => String(n).padStart(2, '0'); download(`gradients-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`, backupText()); V.backup = Date.now(); say('Backup saved to your downloads'); },
};
const locked = () => say('Switch to my order to move things');
function moveCmp(i, j) { // the collection takes over the new order, in the places these already held
  if (i < 0 || j < 0 || j >= S.cmp.length || i === j) return; if (S.cdrag == null && !view()) snap(); S.cmp.splice(j, 0, S.cmp.splice(i, 1)[0]); if (view()) return; // your order isn't showing, so it stays
  const L = coll().ids, m = S.cmp.filter(x => L.includes(x)), at = m.map(x => L.indexOf(x)).sort((a, b) => a - b); at.forEach((p, k) => L[p] = m[k]);
}
const act = async (k, ...r) => { if (!A[k]) return; S.open = S.menu; S.menu = ''; const p = A[k](...r); draw(); if (p?.then) { await p; draw(); } };

document.addEventListener('click', e => {
  if (drag.done) { drag.done = false; return; } const b = e.target.closest('[data-a]');
  if (!b) { if (S.menu && !e.target.closest('.menu')) { S.menu = ''; draw(); } if (bd.curveOpen() && !e.target.closest('#curve') && S.scene === 'build') { bd.closeCurve(); draw(); } return; }
  if (b.disabled || (b.tagName !== 'BUTTON' && e.target.closest('input,.scrub'))) return; const [k, ...r] = b.dataset.a.split(':'); act(k, ...r);
});
document.addEventListener('dblclick', e => {
  const t = e.target.closest('[data-a^="sel:"]'); if (t) { act('edit', t.dataset.a.slice(4)); return; }
  const f = e.target.closest('[data-d^="fx:"]'); if (f) { snap(); const x = bd.effect(f.dataset.d.slice(3)); x.v = FXK[x.k].def ?? 0; x.on = false; draw(); }
});

/* ---- keys: left hand on E S D F, right hand on the mouse ---- */
const typing = e => e.matches?.('input:not([type=file]),textarea');
function walk(k) { // to the next tile, or to the closest one in the row above or below
  const T = $$('.fams .t'), c = T.find(x => x.classList.contains('sel')), to = n => { if (n) S.sel = n.dataset.a.slice(4); }; if (!c) return to(T[0]); if (k === 's' || k === 'f') return to(T[T.indexOf(c) + (k === 'f' ? 1 : -1)]);
  const r = c.getBoundingClientRect(), x = r.left + r.width / 2; let best = Infinity, n; for (const t of T) { const q = t.getBoundingClientRect(), dy = k === 'e' ? r.top - q.bottom : q.top - r.bottom; if (dy < 0) continue; const d = dy * 4 + Math.abs(q.left + q.width / 2 - x); if (d < best) { best = d; n = t; } } to(n);
}
const ARROWS = { arrowleft: 's', arrowright: 'f', arrowup: 'e', arrowdown: 'd' };
function onKey(k, e) {
  const s = S.scene, way = ARROWS[k] || k, side = { s: -1, f: 1 }[way], updown = { e: -1, d: 1 }[way];
  if (k === 'q' || k === 'escape') { if (S.menu) return () => { S.menu = ''; draw(); }; if (bd.curveOpen()) return () => act('curveclose'); return s !== 'catalog' && (() => act('scene', 'catalog')); }
  if (k === 'a') return () => act('fresh');
  if (k === 'p' && s !== 'add' && s !== 'export' && cur()) return () => act('scene', s === 'full' ? 'catalog' : 'full');
  if (s === 'add' || s === 'export') return;
  if (s === 'full') { if (side || updown) return () => { walk(side ? way : updown > 0 ? 'f' : 's'); draw(); }; }
  if (/^[1-5]$/.test(k) && cur()) return () => act('star', S.sel, k);
  if (k === ' ') return () => act('collect');
  if (s === 'build') {
    if (side) return () => { const o = bd.order(cur()), i = o.findIndex(x => x.i === S.stop); act('stop', o[cl(i + side, 0, o.length - 1)].i); };
    if (updown) return () => { const F = $$('.film button'), i = F.findIndex(x => x.classList.contains('on')); F[i < 0 ? 0 : i + updown]?.click(); };
    if (k === 'b') return () => { if (!e.repeat) { S.before = true; draw(); } };
    const f = { x: 'delstop', delete: 'delstop', g: 'addstop', v: 'flip' }[k]; return f && (() => act(f));
  }
  if (s === 'cull') { const L = vw.cullIds(), i = L.indexOf(S.sel); if (side) return () => act('sel', L[cl(i + side, 0, L.length - 1)]); if (updown) return () => act('step', updown); if (k === 'r' && S.queue[S.at]) return () => act('rest'); if (k === 'w' && cur()) return () => act('scene', 'build'); return; }
  if (s === 'compare') { const d = side || updown, i = S.cmp.indexOf(S.sel); if (d) return () => { if (e.shiftKey) moveCmp(i, i + d); else S.sel = S.cmp[cl(i + d, 0, S.cmp.length - 1)] || S.sel; draw(); }; if (k === 'w' && cur()) return () => act('scene', 'build'); if (k === 'c') return () => act('mark'); return; }
  if (side || updown) return () => { walk(way); draw(); show(); };
  if (k === 'r') return S.cmp.length > 1 && (() => act('scene', 'compare'));
  if (s === 'gaps' && !$('.t.sel') && !(k === 'w' && $('.slot.sel'))) return k === 'g' && (() => act('scene', 'catalog')); // nothing picked here
  const f = { x: ['arch'], delete: ['remove'], c: ['mark'], w: ['scene', 'build'], t: ['scene', 'cull'], g: ['scene', s === 'gaps' ? 'catalog' : 'gaps'] }[k]; return f && (() => act(...f));
}
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase(), t = e.target; if (t.closest?.('.ask')) return;
  if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y') && !typing(t)) { e.preventDefault(); act(k === 'y' || e.shiftKey ? 'redo' : 'undo'); return; }
  if (typing(t)) { if (k === 'enter' && t.tagName === 'INPUT') { t.blur(); } else if (k === 'escape') { if (t.id !== 'nm' && t.id !== 'q') t.value = t.getAttribute('value') || ''; t.blur(); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey || t.closest?.('#curve')) return;
  const grip = t.closest?.('.grip'); if (grip && (k === 'arrowup' || k === 'arrowdown')) { e.preventDefault(); if (view()) { locked(); return; } const L = coll().ids, i = +grip.dataset.g, j = i + (k === 'arrowup' ? -1 : 1); if (L[j]) { snap(); [L[i], L[j]] = [L[j], L[i]]; draw(); $$('.grip')[j]?.focus(); } return; }
  const f = onKey(k, e); if (!f) return; e.preventDefault(); if (t !== document.body) t.blur?.(); f();
});
document.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'b' && S.before) { S.before = false; draw(); } });
addEventListener('blur', () => { if (S.before) { S.before = false; draw(); } });

/* ---- typing into fields ---- */
function commit(t) {
  const v = t.value.trim(), g = cur(); if (!g) return;
  if (t.id === 'tagi') { if (v && !g.tags.includes(v)) { snap(); g.tags.push(v); } t.value = ''; }
  else if (t.dataset.h != null) { const s = g.stops[t.dataset.h], c = okHex(v) || toHex(v); if (s && c && c !== s.c) { snap(); s.c = c; recent(c); } }
  else if (t.dataset.n && v !== t.getAttribute('value')) { const k = t.dataset.n, x = parseFloat(v); if (!isNaN(x)) { snap(); bd.setColor({ [k]: k === 'H' ? ((x % 360) + 360) % 360 : k === 'C' ? Math.max(0, x) : cl(x / bd.SCALE[k], 0, k === 'h' ? .9999 : 1) }); recent(g.stops[S.stop].c); } }
}
document.addEventListener('focusin', e => { const t = e.target; if (t.id === 'nm') snap(); if (t.dataset?.h != null && +t.dataset.h !== S.stop) { S.stop = +t.dataset.h; draw(); } if (t.dataset?.h != null || t.dataset?.n) t.select?.(); });
document.addEventListener('focusout', e => { const t = e.target; if (!typing(t) || t.closest('.ask,#curve')) return; if (t.id === 'nm') { cur() && (cur().name = t.value.trim()); unsnap(); } else commit(t); setTimeout(draw); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') S.q = t.value; else if (t.id === 'nm') cur().name = t.value.slice(0, 60); else if (t.id === 'pb') { S.paste = t.value; S.found = parse(t.value); } else return; draw(); });

/* ---- paste, drop and open: pictures go to the image tool, text is searched for gradients, backups are loaded ---- */
async function take(files) {
  const pics = files.filter(f => /^image\//.test(f.type)), rest = files.filter(f => !pics.includes(f)); S.menu = '';
  if (pics.length) { if (await im.open(pics)) { S.scene = 'add'; bd.closeCurve(); } else say('That picture would not open'); }
  const lists = [], texts = []; for (const f of rest) { const t = await f.text(), lib = backupIn(t); if (lib) { const r = st.mergeLibrary(lib); if (r) { S.scene = 'catalog'; S.sel = ''; S.q = S.tag = ''; keep(); say(r.added ? `Added ${r.added} from the backup${r.had ? `. ${r.had} were already here` : ''}` : 'Everything in that backup is already here'); } else say('That backup is not complete, so nothing changed'); } else { const g = parse(t); g.length ? (lists.push(...g), texts.push(t)) : say('No gradients found in that file'); } }
  if (lists.length) arrive(once(lists), texts.length > 1 ? '' : texts[0]);
  draw();
}
document.addEventListener('change', e => { const t = e.target; if (t.type === 'file' && t.files.length) { take([...t.files]); t.value = ''; } });
document.addEventListener('paste', e => {
  const d = e.clipboardData, files = [...d.files]; if (e.target.closest?.('.ask')) return; if (files.length) { e.preventDefault(); take(files); return; } if (typing(e.target)) return;
  e.preventDefault(); const t = d.getData('text'), g = parse(t); g.length ? arrive(g, t) : say('No gradient in what you pasted'); draw();
});
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => { e.preventDefault(); const f = [...e.dataTransfer.files]; if (f.length) take(f); else { const t = e.dataTransfer.getData('text'), g = parse(t); if (g.length) { arrive(g, t); draw(); } } });

/* ---- drags, named by data-d="kind:argument" ---- */
const drag = { done: false }, ghost = $('#ghost'); let dr = null, frame = 0;
const at = (el, e) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r]; };
document.addEventListener('pointerdown', e => {
  drag.done = false; const el = e.target.closest('[data-d]'); if (!el || !app.contains(el) || e.target.closest('.st,input')) return; const [k, a] = el.dataset.d.split(':');
  if (k === 'pic') { e.preventDefault(); document.activeElement?.blur?.(); pressPicture(el, e); draw(); return; }
  if (e.button || el.disabled) return; dr = { k, a, el, x: e.clientX, y: e.clientY };
  if (k === 'tile' || k === 'slot' || k === 'cmp') { dr.wait = true; return; } // a click until it moves
  e.preventDefault(); document.activeElement?.blur?.(); if (k === 'before') { S.before = true; draw(); return; }
  if (k === 'match' || k === 'picks') { move(e); draw(); return; }
  snap(); if (k === 'stop') { S.stop = +a; dr.el = el.closest('.ramp'); dr.wait = true; dr.snapped = true; } else if (k === 'ramp') { if (bd.addStop(cl(at(el, e)[0]))) { dr.k = 'stop'; dr.a = S.stop; } else { dr = null; say(`${bd.MAX} stops is the most`); } }
  else if (k === 'pos') { S.stop = +a; dr.wait = dr.snapped = true; } else if (k === 'fx') dr.wait = dr.snapped = true; else move(e); draw();
});
function pressPicture(el, e) {
  const [x, y, r] = at(el, e), I = im.I; if (I.mode === 'path') { if (e.button) return; I.path = [[cl(x), cl(y)]]; dr = { k: 'path', el }; return; }
  let i = I.points.findIndex(p => Math.hypot((p[0] - x) * r.width, (p[1] - y) * r.height) < 15); if (e.button === 2) { if (i >= 0) I.points.splice(i, 1); return; } if (e.button) return; if (i < 0) i = I.points.push([cl(x), cl(y)]) - 1; dr = { k: 'point', a: i, el };
}
document.addEventListener('contextmenu', e => { if (e.target.closest('.pic')) e.preventDefault(); const s = e.target.closest('.ramp [data-d^="stop:"]'); if (s) { e.preventDefault(); act('delstop', s.dataset.d.slice(5)); } });
const FINE = { hue: 1, posterize: 1 };
function move(e) {
  const [x, y] = at(dr.el, e), k = dr.k, I = im.I;
  if (k === 'match') V.match = +(.05 + cl(x) * .13).toFixed(4); else if (k === 'picks') I.picks = Math.round(2 + cl(x) * 10);
  else if (k === 'point') I.points[dr.a] = [cl(x), cl(y)]; else if (k === 'path') { const l = I.path.at(-1); if (Math.hypot(x - l[0], y - l[1]) > .005) I.path.push([cl(x), cl(y)]); }
  else if (k === 'stop') { const g = bd.cur(); dr.off = (y > 1.7 || y < -.7) && g.stops.length > 2; g.stops[dr.a].p = +cl(x).toFixed(4); dr.el.classList.toggle('kill', dr.off); }
  else if (k === 'pos') bd.cur().stops[dr.a].p = +cl(x).toFixed(4);
  else if (k === 'fx') { const { min, max } = FXK[dr.a], f = bd.effect(dr.a); let v = min + cl(x) * (max - min); v = FINE[dr.a] ? Math.round(v) : Math.round(v * 100) / 100; if (min < 0 && Math.abs(v) < (max - min) * .012) v = 0; f.v = v; f.on = true; bd.cur().grade.on = true; }
  else if (k === 'sv') bd.setColor(V.mode === 'oklch' ? { L: 1 - cl(y), C: cl(x) * bd.CMAX } : { s: cl(x), v: 1 - cl(y) });
  else if (k === 'hue') bd.setColor(V.mode === 'oklch' ? { H: cl(y) * 359.9 } : { h: cl(y) * .9999 });
  else if (k === 'ch') bd.setColor({ [dr.a]: dr.a === 'C' ? cl(x) * bd.CMAX : dr.a === 'H' ? cl(x) * 359.9 : dr.a === 'h' ? cl(x) * .9999 : cl(x) });
  else if (k === 'tile' || k === 'slot') moveToList(e); else if (k === 'cmp') { const C = $$('.ci').map(q => q.getBoundingClientRect()); let j = C.findIndex(b => V.lay === 'stack' ? e.clientY < b.bottom : e.clientX < b.right); if (j < 0) j = C.length - 1; if (j !== S.cdrag) { moveCmp(S.cdrag, j); S.cdrag = j; } }
}
function moveToList(e) { // a tile or a row over the ranked list takes its place there while you drag
  const L = coll().ids, ol = $('.slots'), fixed = view(); if (!ol) return; const r = ol.getBoundingClientRect(), inside = e.clientX > r.left - 10 && e.clientX < r.right + 10 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20, i = L.indexOf(dr.id);
  if (inside || dr.k === 'slot') { let j = $$('.slot', ol).findIndex(q => e.clientY < q.getBoundingClientRect().bottom); if (j < 0 || fixed) j = L.length; if (i >= 0) { j = Math.min(j, L.length - 1); if (i !== j && !fixed) L.splice(j, 0, L.splice(i, 1)[0]); } else L.splice(j, 0, dr.id); S.drag = lined().indexOf(dr.id); } else if (!dr.had && i >= 0) { L.splice(i, 1); S.drag = null; }
  if (dr.k === 'tile') ghost.style.cssText = `display:${inside ? 'none' : 'block'};left:${e.clientX + 8}px;top:${e.clientY - 30}px;${down(dr.id)}`;
}
document.addEventListener('pointermove', e => {
  if (!dr) return;
  if (dr.wait) {
    if (Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < 4) return; dr.wait = false; drag.done = true;
    if (dr.k === 'slot' && view()) { dr = null; locked(); return; }
    if (!dr.snapped) { snap(); if (dr.k === 'cmp') S.cdrag = +dr.a; else { dr.id = dr.k === 'slot' ? coll().ids[dr.a] : dr.a; dr.had = coll().ids.includes(dr.id); if (isArch(dr.id)) { dr = null; return; } S.sel = dr.id; } }
  }
  dr.e = e; if (dr.k === 'path') move(e); if (frame) return; frame = requestAnimationFrame(() => { frame = 0; if (!dr?.e) return; if (dr.k !== 'path') move(dr.e); draw(); });
});
function end(e) {
  if (!dr) return; const d = dr; if (d.e && !d.wait && d.k !== 'path' && d.k !== 'before') move(d.e); dr = null; S.before = false; S.drag = S.cdrag = null; ghost.style.display = 'none';
  if (d.k === 'stop') { d.el.classList.remove('kill'); if (d.off) bd.delStop(+d.a); }
  if (['sv', 'hue', 'ch'].includes(d.k)) recent(bd.cur().stops[S.stop].c); unsnap(); if (!d.wait) setTimeout(() => drag.done = false, 60); draw();
}
document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);

/* ---- start ---- */
// Made for a desktop window. Below 1240 px wide the whole app scales down instead of rearranging.
const size = () => { const z = cl(innerWidth / 1240, .5, 1); root.style.setProperty('--z', z); root.style.setProperty('--ah', Math.max(680, innerHeight / z) + 'px'); }; addEventListener('resize', size);
st.load(() => say('This browser is out of space, so the last change is not saved. Save a backup.'));
addEventListener('storage', e => { if (st.follow(e)) draw(); }); addEventListener('pagehide', () => st.save());
size(); draw();
