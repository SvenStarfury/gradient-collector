// Gradient collector: entry point. Plain ES modules, no build step.
import { S, load, commit, go, onRestore, saveSettings } from './js/store.js';
import { $, say, seg, sheet, topSheet, typing, wireSheets } from './js/ui.js';
import { initPicker, closePicker, pickerOpen } from './js/picker.js';
import { initEditor, render as renderEd } from './js/editor.js';
import { initViewer, draw as drawViewer, step } from './js/viewer.js';
import { initLibrary, render as renderLib, trKey, pvKey, trOpen, pvOpen, colMenuKey, closeColMenu } from './js/library.js';

load();
initPicker(); initEditor(); initViewer(); initLibrary(); wireSheets();
commit(); renderEd(); renderLib(); drawViewer();

const undo = d => { closePicker(); if (go(d)) say(d < 0 ? 'Undone' : 'Redone'); };
document.querySelectorAll('[data-undo]').forEach(b => b.onclick = () => undo(-1));
document.querySelectorAll('[data-redo]').forEach(b => b.onclick = () => undo(1));
onRestore(lib => { renderEd(); if (lib) renderLib(); drawViewer(); });

function theme(t) { S.settings.theme = t; document.documentElement.dataset.theme = t; saveSettings(); settingsUI(); renderEd(); drawViewer(); }
$('themeb').onclick = () => theme(S.settings.theme === 'dark' ? 'light' : 'dark');
function settingsUI() { document.querySelectorAll('[data-set]').forEach(el => seg(el, S.settings[el.dataset.set])); }
document.querySelectorAll('[data-set]').forEach(el => el.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = el.dataset.set; let v = b.dataset.v; if (v === 'true' || v === 'false') v = v === 'true';
  if (k === 'theme') return theme(v); S.settings[k] = v; saveSettings(); settingsUI(); drawViewer();
}));
settingsUI();

document.addEventListener('keydown', e => {
  if (trKey(e) || pvKey(e)) { e.preventDefault(); return; }
  if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key) && !typing(e.target)) { e.preventDefault(); undo(e.key.toLowerCase() === 'y' || e.shiftKey ? 1 : -1); return; }
  if (e.key === 'Escape') { if (!$('colm').hidden) { closeColMenu(); return; } if (pickerOpen()) { closePicker(); return; } const t = topSheet(); if (t) { sheet(t.id, false); return; } }
  if (colMenuKey(e)) { e.preventDefault(); return; }
  if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'p' || e.key === 'P') pvOpen(); else if (e.key === 't' || e.key === 'T') trOpen();
  else if (e.key === '[') step(-1); else if (e.key === ']') step(1);
});
document.addEventListener('pointerdown', e => {
  if (pickerOpen() && !e.target.closest('#cp,#hds,#sw,#rampw')) closePicker();
});
