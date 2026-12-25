// Color gaps: which hues, lightnesses and greys a set of gradients has, and which it lacks.
import { S, all, by, coll, isArch, V } from './store.js';
import { graded } from './grade.js';
import { lch, r2h, unlch } from './color.js';
import { key } from './auto.js';
import { btn, seg, esc } from './ui.js';
import { split, tile } from './views.js';

/* ---- the judgment calls, all in one place ---- */
const GREY = .04;          // OKLCH chroma under this counts as grey
const PART = 5;            // percent of a gradient a color has to fill to count
const ALL_GREY = .05;      // all grey: nothing in it goes over this chroma (a barely tinted stop is fine)
const BROWN = { from: 25, to: 100, chroma: .13, light: .65, strays: 5 }; // brown: these hues, up to this chroma, some of it darker than `light`, at most this percent anything else
const NEUTRAL = .01;       // greys under this chroma are neither warm nor cool
const BANDS = [['light', .76, .86, .07], ['mid', .56, .66, .13], ['deep', .36, .46, .11], ['dark', 0, .3, .07]]; // name, lowest lightness, and the lightness and chroma a square is drawn in
const GREYS = [['warm grey', .022, 65], ['neutral grey', 0, 0], ['cool grey', .022, 255]];
const NAMES = [[0, 'pink'], [1.6, 'red'], [3.8, 'orange'], [6.6, 'yellow'], [9.5, 'green'], [12.4, 'teal'], [14.6, 'cyan'], [17.2, 'blue'], [19.7, 'violet'], [22, 'magenta']];

const deg = i => i * 15 + 7.5, hueName = i => NAMES.map(([a, n]) => [Math.min(Math.abs(a - i), 24 - Math.abs(a - i)), n]).sort((a, b) => a[0] - b[0])[0][1];
const hueColor = (i, r) => r2h(unlch([BANDS[r][2], BANDS[r][3], deg(i)])), greyColor = (i, r) => r2h(unlch([BANDS[r][2], GREYS[i][1], GREYS[i][2]]));

// What one gradient holds, as a set of names: h:hue, c:band:hue, g:band:grey, grey, brown. Cached by content.
const memo = new Map();
export function holds(g) {
  const k = key(g); let o = memo.get(k); if (o) return o; const f = graded(g), n = {}, up = q => n[q] = (n[q] || 0) + 1; let most = 0, stray = 0, brown = 0;
  for (let i = 0; i < 100; i++) {
    const [L, C, h] = lch(f(i / 99)), r = BANDS.findIndex(b => L >= b[1]); most = Math.max(most, C);
    if (C < GREY) { up(`g:${r}:${C < NEUTRAL ? 1 : Math.cos((h - 65) * Math.PI / 180) > 0 ? 0 : 2}`); continue; }
    const q = Math.floor(h / 15) % 24; up(`h:${q}`); up(`c:${r}:${q}`); if (h >= BROWN.from && h < BROWN.to && C < BROWN.chroma) { if (L < BROWN.light) brown++; } else stray++;
  }
  o = new Set(Object.keys(n).filter(q => n[q] >= PART)); if (most < ALL_GREY) o.add('grey'); else if (brown >= PART && stray <= BROWN.strays) o.add('brown');
  if (memo.size > 3000) memo.clear(); memo.set(k, o); return o;
}
const scope = () => V.scope === 'all' ? all().filter(g => !isArch(g.id)) : coll().ids.map(by);
export const picked = () => S.gap ? scope().filter(g => holds(g).has(S.gap)) : [];
// The stops a gradient starts with when you click a gap: the missing color, between near black and near white.
export function startFor(k) {
  if (k === 'brown') return ['#17120E', '#7A4A2B', '#EBD9C4'];
  const [t, a, b] = k.split(':'), c = t === 'grey' ? '#8B8B8B' : t === 'h' ? hueColor(+a, 1) : t === 'c' ? hueColor(+b, +a) : greyColor(+b, +a); return ['#17181A', c, '#F1EFEA'];
}
const title = k => { const [t, a, b] = k.split(':'); return t === 'h' ? hueName(+a) : t === 'c' ? `${BANDS[a][0]} ${hueName(+b)}` : t === 'g' ? `${BANDS[a][0]} ${GREYS[b][0]}` : `${t} all the way`; };

export function gaps() {
  const list = scope(), n = {}; for (const g of list) for (const k of holds(g)) n[k] = (n[k] || 0) + 1;
  const c = k => n[k] || 0, H = [...Array(24).keys()], top = Math.max(1, c('grey'), c('brown'), ...H.map(i => c(`h:${i}`)));
  const tip = (k, start) => { const v = c(k), t = title(k); return `aria-label="${t}, ${v}" title="${t}: ${v ? v + (v > 1 ? ' gradients' : ' gradient') : 'none'}. Click to ${start || !v ? 'start one' : 'see ' + (v > 1 ? 'them' : 'it')}"`; };
  const bar = (k, color, start) => `<button type="button" class="gb${S.gap === k ? ' on' : ''}" data-a="gap:${k}" ${tip(k, start)}><b>${c(k)}</b><i class="${c(k) ? '' : 'none'}" style="${c(k) ? `height:${(c(k) / top * 100).toFixed(1)}%;background:${color}` : ''}"></i></button>`;
  const cell = (k, color) => { const v = c(k); return `<button type="button" class="gs${S.gap === k ? ' on' : ''}" data-a="gap:${k}" ${tip(k)}><i class="${v ? '' : 'none'}" style="${v ? `width:${(9 + 15 * Math.sqrt(Math.min(v, 12) / 12)).toFixed(1)}px;background:${color}` : ''}"></i></button>`; };
  const names = `<span class="gn">${NAMES.map(([i, t]) => `<span style="left:${(i + .5) / 24 * 100}%">${t}</span>`).join('')}</span>`;
  const by10 = NAMES.map(([, t]) => [t, H.filter(i => hueName(i) === t).reduce((s, i) => s + c(`h:${i}`), 0)]), out = by10.filter(x => !x[1]).map(x => x[0]), extra = ['grey', 'brown'].filter(k => !c(k));
  const lacks = !list.length ? `${esc(coll().name)} is empty, so every color is a gap` : [out.length ? `No ${out.join(', ')}` : '', extra.length ? `${out.length ? 'nothing' : 'Nothing'} all ${extra.join(' or ')}` : ''].filter(Boolean).join(', ') || 'Every hue is in there somewhere. The dashed squares are the gaps';
  const P = picked(), sel = P.some(g => g.id === S.sel);
  return split(`<section class="pane"><div class="row">${btn('', 'scene:catalog', { i: 'back', l: 'Back to the catalog, Q' })}<span class="ttl">color gaps</span>${seg([['coll', `${esc(coll().name)} ${coll().ids.length}`], ['all', `whole catalog ${all().filter(g => !isArch(g.id)).length}`]], V.scope, 'gapscope', 'Look at')}<span class="mut nm">${lacks}</span></div>
 <div class="gap scr"><div class="gp gh"><span class="ttl">bars</span><span></span><span class="mut">Gradients that contain each hue</span></div>
 <div class="gp bars"><span></span><span class="g2">${bar('grey', '#8B8B8B', true)}${bar('brown', '#7A4A2B', true)}</span><span class="h24">${H.map(i => bar(`h:${i}`, hueColor(i, 1))).join('')}</span></div>
 <div class="gp gl"><span></span><span class="g2"><span>all grey</span><span>all brown</span></span>${names}</div>
 <div class="gp gh"><span class="ttl">grid</span><span class="mut">Greys</span><span class="mut">Bigger square, more gradients. Dashed, none: click one to start it</span></div>
 ${BANDS.map(([t], r) => `<div class="gp"><span class="gt">${t}</span><span class="g3">${GREYS.map((_, i) => cell(`g:${r}:${i}`, greyColor(i, r))).join('')}</span><span class="h24">${H.map(i => cell(`c:${r}:${i}`, hueColor(i, r))).join('')}</span></div>`).join('')}
 <div class="gp gl"><span></span><span class="g3"><span>warm</span><span></span><span>cool</span></span>${names}</div></div>
 <div class="sech"><span class="ttl">${S.gap ? title(S.gap) : 'gradients'}</span><span class="cnt">${S.gap ? P.length : ''}</span></div>
 <div class="fams scr gf">${P.length ? `<div class="ts wrapt">${P.map(tile).join('')}</div>` : `<p class="mut">${S.gap ? 'None here. Click it again to start one.' : 'Click a bar or a square to see its gradients here.'}</p>`}</div>
 <div class="foot"><span class="mut">Double click a gradient to build on it, or drag it into the collection</span><span class="grow"></span>${btn(sel && coll().ids.includes(S.sel) ? 'Take out' : 'Collect', 'collect', { k: 'Space', off: !sel })}${btn('Build', 'scene:build', { k: 'W', c: 'pri', off: !sel })}</div></section>`);
}
