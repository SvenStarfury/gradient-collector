// The screens: catalog, cull, compare, add, export and preview. Each returns HTML; app.js handles every click and key.
import { D, S, V, all, by, coll, isArch, isKept, isNew, no, label, canUndo, canRedo } from './store.js';
import { measure, lookalikes, TAGS } from './auto.js';
import { FORMATS } from './io.js';
import { I, pic, ratio, colorAt, sample } from './image.js';
import { r2h } from './color.js';
import { btn, seg, stars, named, esc, ic, across, down, loose } from './ui.js';

export const topBar = () => `<header class="tb"><h1 class="ttl">gradient collector</h1>${btn('', 'undo', { i: 'undo', l: 'Undo, Ctrl Z', off: !canUndo() })}${btn('', 'redo', { i: 'redo', l: 'Redo, Ctrl Shift Z', off: !canRedo() })}<span class="grow"></span>${btn('', 'menu:keys', { i: 'keys', l: 'Keys', c: S.menu === 'keys' ? 'on' : '' })}${btn('', 'theme', { i: 'theme', l: 'Light or dark' })}<span class="vr"></span>${btn('Backup', 'menu:backup', { i: 'file', c: S.menu === 'backup' ? 'on' : '' })}${btn('Export', 'scene:export', { i: 'send' })}${btn('Add', 'scene:add', { i: 'plus', c: 'pri' })}${S.menu === 'backup' ? backupMenu() : S.menu === 'keys' ? keysPanel() : ''}</header>`;
const backupMenu = () => `<div class="menu" style="right:12px"><button type="button" data-a="savebackup">${ic('save')}Save backup</button><label class="mi" for="bkf">${ic('file')}Load backup</label><input id="bkf" type="file" accept=".json,.css,.txt" hidden><p class="mut">${V.backup ? 'Last saved ' + new Date(V.backup).toLocaleDateString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'No backup saved yet'}</p></div>`;
const KEYS = [['Everywhere', [['A', 'new gradient'], ['Ctrl V', 'paste one in'], ['P', 'full screen'], ['Q', 'back'], ['Ctrl Z', 'undo']]], ['Catalog', [['E S D F', 'move'], ['1 to 5', 'stars'], ['Space', 'collect'], ['W', 'build'], ['C', 'mark to compare'], ['R', 'compare them'], ['T', 'cull'], ['X', 'archive']]], ['Cull', [['S F', 'move'], ['E D', 'group'], ['R', 'archive the rest']]], ['Build', [['S F', 'stop'], ['E D', 'gradient'], ['G', 'add a stop'], ['X', 'remove it'], ['V', 'flip'], ['B', 'hold for before']]]];
const keysPanel = () => `<div class="menu keys" style="right:12px">${KEYS.map(([t, k]) => `<section><b>${t}</b>${k.map(([a, b]) => `<span><span class="kbd">${a}</span>${b}</span>`).join('')}</section>`).join('')}</div>`;

/* ---- catalog ---- */
const text = g => (label(g) + ' ' + no(g) + ' ' + g.tags + ' ' + measure(g).tags + ' ' + g.stops.map(s => s.c)).toLowerCase();
export const shown = () => all().filter(g => (V.view === 'archive' ? isArch(g.id) : V.view === 'new' ? isNew(g.id) : !isArch(g.id)) && (!S.tag || g.tags.includes(S.tag) || measure(g).tags.includes(S.tag)) && (!S.q || text(g).includes(S.q.toLowerCase())));
const HUES = [[30, 'red'], [65, 'orange'], [105, 'yellow'], [160, 'green'], [215, 'teal'], [275, 'blue'], [325, 'violet'], [361, 'pink']];
export function groups() {
  const list = shown(), byStars = (a, b) => (D.stars[b.id] || 0) - (D.stars[a.id] || 0), newest = (a, b) => (a.old ? 1 : 0) - (b.old ? 1 : 0) || b.n - a.n;
  if (V.group === 'newest') return list.length ? [{ label: 'newest first', solo: true, list: list.sort(newest) }] : [];
  if (V.group === 'lookalike') return lookalikes(list, V.match).map(f => f.solo ? f : { ...f, list: [...f.list].sort(byStars) });
  const name = { hue: g => measure(g).chromatic ? HUES.find(([h]) => measure(g).hue < h)[1] : 'neutral', stars: g => D.stars[g.id] ? '★'.repeat(D.stars[g.id]) : 'no stars', tag: g => g.tags[0] || measure(g).tags[0] || 'untagged' }[V.group], m = new Map();
  for (const g of list.sort((a, b) => measure(a).hue - measure(b).hue)) { const k = name(g); m.set(k, [...(m.get(k) || []), g]); }
  const o = [...m].map(([label, list]) => ({ label, list: list.sort(byStars) }));
  if (V.group === 'stars') o.sort((a, b) => (D.stars[b.list[0].id] || 0) - (D.stars[a.list[0].id] || 0)); if (V.group === 'tag') o.sort((a, b) => b.list.length - a.list.length); return o;
}
const tile = g => {
  const id = g.id, r = coll().ids.indexOf(id), t = esc(label(g));
  return `<button type="button" class="t${S.sel === id ? ' sel' : ''}" data-a="sel:${id}" data-d="tile:${id}" style="${down(id)}" aria-label="${t}" title="${t}">${r >= 0 ? `<span class="plate n">${r + 1}</span>` : V.view === 'all' && isNew(id) ? '<span class="plate top">new</span>' : ''}${D.stars[id] ? `<span class="plate">★${D.stars[id]}</span>` : ''}${S.cmp.includes(id) ? `<span class="plate cm">${ic('compare')}</span>` : ''}</button>`;
};
const archRow = n => `<div class="arch">${ic('arch')}<span>${n ? 'Archive' : 'The old gradients are in the archive'}</span><span class="cnt">${D.arch.length}</span><span class="sl s">${D.arch.slice(0, 40).map(id => `<i style="${down(id)}"></i>`).join('')}</span><span class="grow"></span>${btn('Look inside', 'view:archive', { off: !D.arch.length })}</div>`;

export function catalog() {
  const live = all().filter(g => !isArch(g.id)), fresh = live.filter(g => isNew(g.id)).length;
  if (!live.length && V.view !== 'archive') return split(`<section class="pane empty"><div class="dz"><h2>Your catalog is empty</h2><p>Paste something with Ctrl V, drop a picture here, or build one.</p><div class="row">${btn('Build one', 'fresh', { c: 'pri', k: 'A' })}${btn('From an image', 'scene:add', { i: 'image' })}${btn('Paste colors or CSS', 'scene:add', { i: 'paste' })}</div></div>${archRow(0)}</section>`);
  const g = by(S.sel), gs = groups(), own = [...new Set(live.flatMap(x => x.tags))].sort(), auto = TAGS.filter(t => live.some(x => measure(x).tags.includes(t))), away = g && isArch(S.sel);
  return split(`<section class="pane"><div class="row">${seg([['all', 'all ' + live.length], ['new', 'new ' + fresh], ['archive', 'archive ' + D.arch.length]], V.view, 'view', 'Show')}<span class="vr"></span><span class="mut">group by</span>${seg([['lookalike', 'lookalikes'], ['hue', 'hue'], ['stars', 'stars'], ['tag', 'tag'], ['newest', 'newest']], V.group, 'group', 'Group by')}${V.group === 'lookalike' ? `<div class="scrub" data-d="match" style="width:128px"><i style="width:${(V.match - .05) / .13 * 100}%"></i><span>Match</span><b>${V.match < .09 ? 'tight' : V.match < .14 ? 'medium' : 'loose'}</b></div>` : ''}<span class="grow"></span></div>
 <div class="row"><input id="q" class="in" placeholder="search name, tag or hex" aria-label="Search" value="${esc(S.q)}" style="width:172px;flex:none"><span class="chips">${[...auto.map(t => [t, 1]), ...own.map(t => [t, 0])].map(([t, a]) => `<button type="button" class="chip${a ? ' auto' : ''}${S.tag === t ? ' on' : ''}" data-a="tag:${esc(t)}">${esc(t)}</button>`).join('')}</span><span class="grow"></span>${fresh && V.view !== 'archive' ? btn(`Cull ${fresh} new`, 'scene:cull', { k: 'T' }) : ''}</div>
 <div class="fams scr">${gs.map(f => `<div class="fam"><div class="fh"><span class="nm">${esc(f.label)}</span><span class="cnt">${f.list.length}</span></div><div class="ts${f.solo || f.list.length > 12 ? ' wrapt' : ''}">${f.list.map(tile).join('')}</div></div>`).join('') || `<p class="mut">${S.q || S.tag ? 'Nothing matches that.' : 'Nothing here.'}</p>`}</div>
 ${g ? `<div class="info"><span class="rp" style="${across(g.id)}"></span><span class="who">${named(g)}${stars(g.id)}</span><span class="chips">${g.tags.slice(0, 2).map(t => `<span class="chip">${esc(t)}</span>`).join('')}${measure(g).tags.slice(0, 2).map(t => `<span class="chip auto">${t}</span>`).join('')}</span><span class="grow"></span>${away ? btn('Delete for good', 'remove') + btn('Bring back', 'arch', { k: 'X', c: 'pri' }) : btn(coll().ids.includes(g.id) ? 'Take out' : 'Collect', 'collect', { k: 'Space' }) + btn('Compare', 'mark', { k: 'C', c: S.cmp.includes(g.id) ? 'on' : '' }) + btn('Archive', 'arch', { k: 'X' }) + btn('Build', 'scene:build', { k: 'W', c: 'pri' })}</div>` : ''}
 ${S.cmp.length ? `<div class="arch">${ic('compare')}<span>${S.cmp.length} picked to compare</span><span class="sl">${S.cmp.map(id => `<i style="${across(id)}"></i>`).join('')}</span><span class="grow"></span>${btn('Clear', 'clear')}${btn('Compare them', 'scene:compare', { k: 'R', off: S.cmp.length < 2 })}</div>` : archRow(1)}</section>`);
}
const split = (left, solo) => `<div class="rk${solo ? ' solo' : ''}">${left}${solo ? '' : `<aside class="pane">${collPane()}</aside>`}</div>`;

/* ---- the ranked collection on the right ---- */
export function collPane() {
  const c = coll(), L = c.ids, un = L.filter(id => !by(id).name).length;
  return `<div class="row"><span class="ttl">collections</span><span class="scroll">${seg(D.colls.map(k => [k.id, `${esc(k.name)} ${k.ids.length}`]), c.id, 'coll', 'Collection')}</span>${btn('', 'newcoll', { i: 'plus', l: 'New collection' })}${btn('', 'menu:coll', { i: 'dots', l: 'Rename or delete this collection', c: S.menu === 'coll' ? 'on' : '' })}${S.menu === 'coll' ? `<div class="menu" style="right:12px;top:42px"><button type="button" data-a="renamecoll">Rename ${esc(c.name)}</button><button type="button" data-a="delcoll"${D.colls.length < 2 ? ' disabled' : ''}>Delete ${esc(c.name)}</button></div>` : ''}</div>
 <ol class="slots">${L.map((id, i) => `<li class="slot${S.drag === i ? ' drag' : ''}${S.sel === id ? ' sel' : ''}" data-d="slot:${i}"><span class="n">${i + 1}</span><button type="button" class="rp" data-a="sel:${id}" style="${across(id)}" aria-label="Select ${esc(label(by(id)))}"></button>${named(by(id))}${stars(id)}<button type="button" class="grip" data-a="none" data-g="${i}" aria-label="Move ${esc(label(by(id)))}, arrow keys work">${ic('grip')}</button></li>`).join('')}${L.length ? '' : '<li class="hint">Drag a gradient here, or press Space on one. This order is the order it exports in.</li>'}</ol>
 <div class="foot"><span class="mut">${L.length ? `${L.length} in order${un ? `, ${un} unnamed` : ''}` : 'Empty'}</span><span class="grow"></span>${btn('Export', 'export', { c: 'pri', i: 'send', off: !L.length })}</div>`;
}

/* ---- cull: one lookalike group at a time, only groups with something new in them ---- */
export function makeQueue() {
  const live = all().filter(g => !isArch(g.id)), sets = lookalikes(live, V.match).filter(f => f.list.some(g => isNew(g.id))), one = (sets.find(f => f.solo)?.list || []).filter(g => isNew(g.id)).map(g => g.id);
  S.queue = sets.filter(f => !f.solo).map(f => ({ label: f.label, ids: f.list.map(g => g.id) })); for (let i = 0; i < one.length; i += 6) S.queue.push({ label: 'one of a kind', solo: true, ids: one.slice(i, i + 6) });
  S.at = 0; if (S.queue[0]) S.sel = S.queue[0].ids.find(isNew);
}
export const cullIds = () => (S.queue[S.at]?.ids || []).filter(id => by(id) && !isArch(id));
export function cull() {
  const f = S.queue[S.at], ids = cullIds(), left = ids.filter(isNew).length;
  if (!f) return split(`<section class="pane one"><div class="dz"><h2>Nothing new left to cull</h2><p>Everything has stars, a place in a collection, or is in the archive.</p>${btn('Back to the catalog', 'scene:catalog', { c: 'pri', k: 'Q' })}</div></section>`, true);
  return split(`<section class="pane"><div class="row">${btn('', 'scene:catalog', { i: 'back', l: 'Back to the catalog, Q' })}<span class="ttl">cull</span><span class="cnt">${S.at + 1} of ${S.queue.length}</span><span class="mut">${esc(f.label)}${f.solo ? '' : `, ${ids.length} alike`}</span><span class="grow"></span>${btn('Previous', 'step:-1', { k: 'E', off: !S.at })}${btn('Skip', 'step:1', { k: 'D' })}</div><div class="prog">${S.queue.map((_, i) => `<i style="opacity:${i <= S.at ? 1 : .18}"></i>`).join('')}</div>
 <div class="big">${ids.map(id => `<div class="bigt${S.sel === id ? ' sel' : ''}"><button type="button" class="rp" data-a="sel:${id}" style="${down(id)}" aria-label="Select ${esc(label(by(id)))}">${isNew(id) ? '<span class="plate">new</span>' : isKept(id) ? `<span class="plate k">in ${esc(D.colls.find(c => c.ids.includes(id)).name)}</span>` : ''}</button>${named(by(id))}${stars(id)}</div>`).join('')}</div>
 <div class="foot"><span class="mut">Star the ones worth keeping with 1 to 5, or press Space to collect one</span><span class="grow"></span>${btn(!left ? 'Next group' : left === 1 ? 'Archive the one without stars' : `Archive the ${left} without stars`, 'rest', { c: 'pri', k: 'R' })}</div></section>`);
}

/* ---- compare: 2 to 4, all in view at the same time ---- */
export function compare() {
  const L = coll().ids, c = S.cmp, name = esc(coll().name);
  return split(`<section class="pane"><div class="row">${btn('', 'scene:catalog', { i: 'back', l: 'Back to the catalog, Q' })}<span class="ttl">compare</span><span class="cnt">${c.length}</span>${seg([['stack', 'stacked'], ['side', 'side by side']], V.lay, 'lay', 'Layout')}<span class="mut">${c.length > 1 ? `Drag them into order, and the ${name} collection follows` : 'Pick 2 to 4 in the catalog with C'}</span><span class="grow"></span>${btn('Clear', 'clear')}</div>
 <div class="cmp ${V.lay}">${c.map((id, i) => { const r = L.indexOf(id); return `<div class="ci${S.sel === id ? ' sel' : ''}${S.cdrag === i ? ' drag' : ''}"><button type="button" class="rp" data-a="sel:${id}" data-d="cmp:${i}" style="${V.lay === 'stack' ? across(id) : down(id)}" aria-label="Select ${esc(label(by(id)))}"></button><div class="cb">${named(by(id))}${stars(id)}<span class="chip auto">${r < 0 ? 'not collected' : `${r + 1} in ${name}`}</span><span class="row tight">${btn('', `cmove:${i}:-1`, { i: V.lay === 'stack' ? 'up' : 'back', l: 'Move it forward, Shift E', off: !i })}${btn('', `cmove:${i}:1`, { i: V.lay === 'stack' ? 'down' : 'next', l: 'Move it back, Shift D', off: i === c.length - 1 })}${btn('', `uncmp:${id}`, { i: 'x', l: 'Take it out of the compare' })}</span></div></div>`; }).join('')}</div></section>`);
}

/* ---- add ---- */
export function addPanel() {
  const m = pic(), g = sample(), k = m ? ratio() : 0, P = p => `${(p[0] * 1000).toFixed(1)} ${(p[1] * 1000 * k).toFixed(1)}`, line = I.mode === 'points' ? I.points : I.path, n = S.found.length, from = S.found[0]?.from;
  const picture = m ? `<div class="pic" data-d="pic" style="aspect-ratio:${1 / k};max-width:${Math.min(100, 72 / k)}%"><canvas id="pic" width="${m.width}" height="${m.height}" aria-label="Picture to sample"></canvas><svg viewBox="0 0 1000 ${1000 * k}" aria-hidden="true">${line.length > 1 ? `<path d="M${line.map(P).join('L')}" class="o"/><path d="M${line.map(P).join('L')}" class="n"/>` : ''}${I.found.map(p => `<circle cx="${p[0] * 1000}" cy="${p[1] * 1000 * k}" r="14" fill="${r2h(colorAt(p))}"/>`).join('')}</svg></div>` : `<label class="dz pick" for="imf">${ic('image')}<b>Open a picture</b><span class="mut">or paste or drop one, or several at once</span></label>`;
  return `<div class="scrim mid"><div class="dlg add" role="dialog" aria-label="Add gradients"><div class="row"><span class="ttl">add</span><span class="mut">Ctrl V and dropping a file work anywhere in the app. You don't have to open this first.</span><span class="grow"></span>${btn('Build from scratch', 'fresh', { i: 'plus', k: 'A' })}${btn('', 'scene:catalog', { i: 'x', l: 'Close, Q' })}</div>
 <div class="ad2"><section><div class="sech"><span class="ttl">from an image</span></div>${picture}<input id="imf" type="file" accept="image/*" multiple hidden>
 ${m ? `<div class="row"><label class="btn" for="imf">${ic('image')}Open image</label>${I.pics.length > 1 ? `${btn('', 'pic:-1', { i: 'back', l: 'Previous picture', off: !I.at })}<span class="cnt">${I.at + 1} of ${I.pics.length}</span>${btn('', 'pic:1', { i: 'next', l: 'Next picture', off: I.at === I.pics.length - 1 })}` : ''}${seg([['points', 'points'], ['path', 'path']], I.mode, 'imode', 'Sample with')}${I.mode === 'path' ? `<div class="scrub" data-d="picks" style="width:120px"><i style="width:${(I.picks - 2) / 10 * 100}%"></i><span>Stops</span><b>${I.picks}</b></div>` : ''}${btn('Clear', 'imclear')}</div><span class="mut two2">${I.mode === 'points' ? 'Click to add a point, drag to move it, right click to remove it. Each point is one exact color.' : 'Draw across the picture. The app picks the colors where it changes most.'}</span>
 <div class="row"><span class="rp bar" style="${g ? loose('img', g) : ''}"></span>${btn('Add to new', 'imadd', { c: 'pri', off: !g })}</div>` : ''}</section>
 <section><div class="sech"><span class="ttl">paste</span></div><textarea id="pb" spellcheck="false" placeholder="CSS, color codes, a Coolors link or JSON" aria-label="Paste CSS, color codes, a Coolors link or JSON"></textarea>
 <div class="fnd scr">${n ? S.found.map((f, i) => `<div class="row"><span class="rp" style="${loose('f' + i, f)}"></span><span class="nm">${esc(f.name || f.stops.length + ' colors')}</span></div>`).join('') : `<p class="mut">${S.paste.trim() ? 'No gradient in there. It needs at least two colors.' : 'What it finds shows up here before you add it.'}</p>`}</div>
 <div class="row"><span class="mut">${n ? `Found ${n === 1 ? 'one gradient' : n + ' gradients'} in ${from}${from === 'CSS' ? ', kept exactly as the site blends it' : ''}` : ''}</span><span class="grow"></span>${btn(n > 1 ? `Add ${n} to new` : 'Add to new', 'pasteadd', { c: 'pri', off: !n })}</div></section></div></div></div>`;
}

/* ---- export ---- */
export const exportIds = () => S.scope === 'coll' || !by(S.sel) ? coll().ids : [S.sel];
export function exportPanel() {
  const ids = exportIds(), un = ids.map(by).filter(g => !g.name), c = coll();
  return `<div class="scrim mid"><div class="dlg exp" role="dialog" aria-label="Export"><div class="row"><span class="ttl">export</span>${seg([['coll', `${esc(c.name)} ${c.ids.length}`], ...(by(S.sel) ? [['one', 'the selected one']] : [])], S.scope, 'scope', 'What')}<span class="grow"></span>${btn('', 'scene:catalog', { i: 'x', l: 'Close, Q' })}</div>
 <div class="ex2"><section><div class="stk scr">${ids.map((id, i) => `<div class="row"><span class="n">${i + 1}</span><span class="rp" style="${across(id)}"></span>${named(by(id))}</div>`).join('') || `<p class="mut">${esc(c.name)} is empty. Collect some gradients first.</p>`}</div>${un.length ? `<div class="warn"><span>${un.length === 1 ? 'One has' : un.length + ' have'} no name and will export as ${un.slice(0, 3).map(no).join(', ')}${un.length > 3 ? ' and so on' : ''}.</span>${btn(un.length === 1 ? 'Name it' : 'Name them', 'edit:' + un[0].id)}</div>` : ''}</section>
 <section><div class="row">${seg([['json', 'json'], ['css', 'css'], ['hex', 'hex'], ['blender', 'blender']], V.fmt, 'fmt', 'Format')}</div><textarea id="out" readonly spellcheck="false" wrap="off" aria-label="Export text"></textarea><div class="row"><span class="mut">${FORMATS[V.fmt].note}</span><span class="grow"></span>${btn('Save file', 'savefile', { i: 'save', off: !ids.length })}${btn('Copy', 'copy', { c: 'pri', i: 'copy', off: !ids.length })}</div></section></div></div></div>`;
}
export const preview = () => `<div class="full" data-a="scene:catalog" style="${across(S.sel)}"><span class="plate">${esc(label(by(S.sel)))}</span></div>`;
