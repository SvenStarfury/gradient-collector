// State, local storage and one undo history that covers both the editor and the library.
import { normGrade } from './grade.js';
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } },
};
export const uid = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const S = {
  mine: [], cols: [], stars: {}, hidden: {},
  settings: Object.assign({ theme: 'light', picker: 'auto', pickMode: 'hsv', sampleMode: 'points', pathStyle: 'smooth', stopsFrom: 'exact', k: 5, wid: 4, previewDir: 'vertical', debug: false }, LS.get('gc-settings', {})),
  ed: null,
};
export const norm = g => ({ ...g, tags: g.tags || [], grade: normGrade(g.grade), stops: g.stops.map(s => ({ p: s.p, c: s.c.toUpperCase() })) });
export function load() {
  S.mine = LS.get('gc-saved', []).filter(g => g && Array.isArray(g.stops) && g.stops.length > 1).map(norm);
  S.stars = LS.get('gc-stars', {}) || {};
  S.cols = LS.get('gc-cols', null);
  if (!S.cols) { // first run on this version: the old ranking becomes a collection
    const rank = LS.get('gc-rank', []); S.cols = rank.length ? [{ id: 'c-rank', name: 'Ranking', ids: rank }] : [];
  }
  const d = LS.get('gc-draft', null);
  S.ed = d && Array.isArray(d.stops) && d.stops.length > 1 ? norm({ marks: null, ...d }) : null;
}
export const saveSettings = () => LS.set('gc-settings', S.settings);
let libStr = '', hist = [], hi = -1; const listeners = new Set();
export const onRestore = f => listeners.add(f);
function persistLib() { LS.set('gc-saved', S.mine); LS.set('gc-stars', S.stars); LS.set('gc-cols', S.cols); }
// Call after any change. lib:true when the library changed.
export function commit(lib = false) {
  if (lib || !libStr) { libStr = JSON.stringify({ mine: S.mine, cols: S.cols, stars: S.stars }); if (lib) persistLib(); }
  const ed = JSON.stringify(S.ed), top = hist[hi];
  if (top && top.ed === ed && top.lib === libStr) return;
  hist = hist.slice(0, hi + 1); hist.push({ ed, lib: libStr }); if (hist.length > 150) hist.shift(); hi = hist.length - 1;
  LS.set('gc-draft', S.ed); undoState();
}
function undoState() { document.querySelectorAll('[data-undo]').forEach(b => b.disabled = hi < 1); document.querySelectorAll('[data-redo]').forEach(b => b.disabled = hi >= hist.length - 1); }
export function go(d) {
  const j = hi + d; if (j < 0 || j >= hist.length) return false;
  const a = hist[hi], b = hist[j]; hi = j; S.ed = JSON.parse(b.ed);
  const libChanged = a.lib !== b.lib; if (libChanged) { const L = JSON.parse(b.lib); S.mine = L.mine; S.cols = L.cols; S.stars = L.stars; libStr = b.lib; persistLib(); }
  LS.set('gc-draft', S.ed); undoState(); listeners.forEach(f => f(libChanged)); return true;
}
