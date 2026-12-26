// The library, where it is saved, and one undo history for everything in it.
import { PRE } from './presets.js';
import { normGrade } from './grade.js';
import { same } from './auto.js';

const KEY = 'gc-lib2';
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch { return false; } },
};
export const uid = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// A gradient: {id, n, name, tags, stops:[{p,c}], interp, space, grade?}. `old` marks the ones from before the fresh start.
export const BLENDS = [['smooth', 'smooth'], ['linear', 'linear'], ['ease', 'ease'], ['cardinal', 'cardinal'], ['bspline', 'b-spline'], ['constant', 'steps']];
const known = v => BLENDS.some(([k]) => k === v) ? v : 'smooth';
export function clean(g) {
  const o = { id: g.id || uid(), n: g.n, name: String(g.name || '').slice(0, 60), tags: [...new Set((g.tags || []).map(String))], stops: g.stops.map(s => ({ p: Math.min(1, Math.max(0, +s.p || 0)), c: String(s.c).toUpperCase() })), interp: known(g.interp), space: ['oklab', 'srgb', 'linear'].includes(g.space) ? g.space : 'oklab' };
  if (g.old) o.old = true; if (g.grade) o.grade = normGrade(g.grade); return o;
}

// The library: gradients by id, stars, collections in your order (each with its last shuffle as `mix`, once it has one), the archive, and the next number.
export let D;
const usable = d => d && d.g && Array.isArray(d.colls) && d.colls.length && Array.isArray(d.arch);
const tidy = d => { for (const k in d.g) if (!/^[\w-]+$/.test(k) || !Array.isArray(d.g[k]?.stops) || d.g[k].stops.length < 2) delete d.g[k]; else d.g[k] = clean({ ...d.g[k], id: k }); const ok = id => !!d.g[id]; d.arch = d.arch.filter(ok); d.colls = d.colls.map(c => ({ id: /^[\w-]+$/.test(c.id) ? c.id : uid(), name: String(c.name || 'collection').slice(0, 40), ids: (c.ids || []).filter(ok), ...(Array.isArray(c.mix) ? { mix: c.mix.filter(ok) } : {}) })); d.stars ||= {}; d.next ||= 1; d.v = 2; return d; };

// First start of this version: an empty catalog. Everything from before goes into the archive, with its stars.
// The old saved data stays where it is in the browser, untouched.
function firstStart() {
  const d = { v: 2, g: {}, stars: {}, colls: [{ id: uid(), name: 'hexlab', ids: [] }], arch: [], next: 1 };
  const mine = LS.get('gc-saved', []) || [], stars = LS.get('gc-stars', {}) || {}, cols = LS.get('gc-cols', []) || [];
  const put = g => { const o = clean({ ...g, old: true }); o.tags.push(...cols.filter(c => c.ids?.includes(g.id)).map(c => c.name).filter(t => t && !o.tags.includes(t))); d.g[o.id] = o; d.arch.push(o.id); if (stars[g.id]) d.stars[o.id] = stars[g.id]; };
  mine.filter(g => Array.isArray(g?.stops) && g.stops.length > 1).forEach((g, i) => put({ ...g, n: 301 + i, name: g.nameAuto ? '' : g.name }));
  PRE.forEach(p => put({ ...p, tags: ['mindful'] })); return d;
}

// What you were looking at. Saved apart from the library, and not part of undo.
export const V = Object.assign({ theme: 'light', view: 'all', group: 'lookalike', match: .115, coll: '', lay: 'stack', mode: 'oklch', strip: 'coll', scope: 'coll', order: 'mine', fmt: 'json', recent: ['#FF4A2E', '#2F6BFF', '#FFD23F', '#1F8A70', '#7A3CFF'], backup: 0 }, pickView(LS.get('gc-settings', {})));
function pickView(s) { const o = {}; for (const k of ['theme', 'view', 'group', 'match', 'coll', 'lay', 'mode', 'strip', 'scope', 'order', 'fmt', 'recent', 'backup']) if (s && s[k] != null) o[k] = s[k]; return o; }
// Where you are right now. Gone on reload.
export const S = { scene: 'catalog', sel: '', tag: '', q: '', cmp: [], stop: 0, queue: [], at: 0, paste: '', found: [], scope: 'coll', roll: 0, menu: '', drag: null, cdrag: null, before: false, rev: '', gap: '', bar: -1, line: [], back: '', from: '' }; // back: the collection to show again when a new one is undone; line: the collection in the order it shows
let seen = ''; const saveView = () => { const s = JSON.stringify(V); if (s !== seen) { seen = s; LS.set('gc-settings', { ...LS.get('gc-settings', {}), ...V }); } };

let saved = '', onFail = () => { };
export function save() {
  saveView(); const s = JSON.stringify(D); if (s === saved) return;
  if (LS.set(KEY, s)) saved = s; else onFail();
}
export function load(fail) { onFail = fail; const d = LS.get(KEY, null); D = usable(d) ? tidy(d) : firstStart(); saved = JSON.stringify(D); if (!usable(d)) LS.set(KEY, saved); }
// Another tab saved: take its version.
export function follow(e) { if (e.key !== KEY || !e.newValue || e.newValue === saved) return false; try { const d = JSON.parse(e.newValue); if (!usable(d)) return false; D = tidy(d); saved = e.newValue; return true; } catch { return false; } }

const hist = [], redone = []; let size = 0;
export const canUndo = () => hist.length > 0, canRedo = () => redone.length > 0;
// Call just before a change.
export function snap() { const s = JSON.stringify(D); if (s === hist.at(-1)) return; hist.push(s); size += s.length; redone.length = 0; while (hist.length > 1 && (hist.length > 150 || size > 3e7)) size -= hist.shift().length; }
// Drops the last snap when nothing came of it (a click that moved nothing).
export function unsnap() { if (hist.length && hist.at(-1) === JSON.stringify(D)) size -= hist.pop().length; }
const swap = (from, to) => { const now = JSON.stringify(D); while (from.length && from.at(-1) === now) from.pop(); if (!from.length) return false; to.push(now); const was = D; D = JSON.parse(from.pop()); for (const c of D.colls) { const o = was.colls.find(x => x.id === c.id); if (o?.mix) c.mix ||= o.mix; } size = hist.reduce((a, s) => a + s.length, 0); return true; };
export const undo = () => swap(hist, redone), redo = () => swap(redone, hist);

/* ---- small questions about the library ---- */
export const all = () => Object.values(D.g), by = id => D.g[id];
export const isArch = id => D.arch.includes(id), isKept = id => D.colls.some(c => c.ids.includes(id)), isNew = id => !D.stars[id] && !isArch(id) && !isKept(id);
export const coll = () => D.colls.find(c => c.id === V.coll) || D.colls[0];
export const no = g => (g.old ? 'Old ' : 'No. ') + String(g.n ?? 0).padStart(3, '0'), label = g => g.name || no(g);

/* ---- changes ---- */
export function add(list) { snap(); return list.map(g => { const o = clean({ ...g, id: uid(), n: D.next++, old: false }); D.g[o.id] = o; return o.id; }); }
const drop = id => D.colls.forEach(c => c.ids = c.ids.filter(x => x !== id));
export function archive(ids) { ids.forEach(drop); D.arch = [...ids, ...D.arch.filter(x => !ids.includes(x))]; }
export const unarchive = id => { D.arch = D.arch.filter(x => x !== id); };
export function remove(id) { drop(id); unarchive(id); delete D.stars[id]; delete D.g[id]; }
// Takes what `from` has that `to` lacks: a name, tags, more stars, and its places in the collections.
function absorb(to, from, stars, colls) {
  const g = D.g[to]; g.name ||= from.name; g.tags = [...new Set([...g.tags, ...from.tags])]; if (stars > (D.stars[to] || 0)) D.stars[to] = stars;
  for (const c of colls) for (const L of [c.ids, c.mix || []]) { const i = L.indexOf(from.id); if (i >= 0 && !L.includes(to)) L[i] = to; }
}
// Each set looks the same. Keeps the collected one, then the one with most stars, then the oldest.
export function dedupe(sets) {
  snap(); let n = 0; const rank = g => [isKept(g.id) ? 0 : 1, -(D.stars[g.id] || 0), g.old ? 0 : 1, g.n || 0];
  for (const s of sets) { const [keep, ...rest] = [...s].sort((a, b) => { const A = rank(a), B = rank(b); return A.map((v, i) => v - B[i]).find(v => v) || 0; }); for (const g of rest) { absorb(keep.id, g, D.stars[g.id] || 0, D.colls); remove(g.id); n++; } } return n;
}
// Puts a backup's gradients, stars, collections and archive next to what is here. Nothing here is replaced or taken away:
// a gradient that is already here is kept as it is, and one that was changed since the backup comes in as a second gradient.
export function mergeLibrary(d) {
  if (!usable(d)) return null; d = tidy(d); snap(); const to = {}, taken = new Set(all().filter(g => !g.old).map(g => g.n)); let added = 0;
  for (const g of Object.values(d.g)) {
    const away = d.arch.includes(g.id), here = by(g.id), t = here && same(here, g) ? here : all().find(x => same(x, g) && (away || !isArch(x.id))) || all().find(x => same(x, g));
    if (t) { to[g.id] = t.id; if (!away && t.id !== g.id && isArch(t.id)) unarchive(t.id); absorb(t.id, g, d.stars[g.id] || 0, []); continue; }
    const id = here ? uid() : g.id, n = g.old || (g.n && !taken.has(g.n)) ? g.n : D.next++; taken.add(n); if (!g.old) D.next = Math.max(D.next, n + 1);
    D.g[id] = { ...g, id, n }; to[g.id] = id; if (d.stars[g.id]) D.stars[id] = d.stars[g.id]; if (away) D.arch.push(id); added++;
  }
  for (const c of d.colls) {
    const here = L => [...new Set(L.map(id => to[id]))].filter(id => id && !isArch(id)), ids = here(c.ids), mix = c.mix && { mix: here(c.mix) }, mine = D.colls.find(x => x.id === c.id) || D.colls.find(x => x.name.toLowerCase() === c.name.toLowerCase());
    if (mine) { mine.ids.push(...ids.filter(id => !mine.ids.includes(id))); if (!mine.mix) Object.assign(mine, mix); } else D.colls.push({ ...c, ids, ...mix });
  }
  return { added, had: Object.keys(d.g).length - added };
}
