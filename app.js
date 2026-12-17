// Gradient collector: all app logic. No build step, no dependencies.
{
const PRE="2:F8F4ED,EDB9BD,AA4488,602A77,211640,0B0C1E|20:E4E3DC,FF4E20,B83312,414E58,323C44,1F282E|47:F7F7F7,ECE4F0,FFB800,FD177B,330099,040348|56:EFEEE9,EEDCCB,E8B793,795953,324038,151515|64:FEF3EE,D5D7D9,E3AF64,996622,2E4967,1A2B3F|68:FAEADD,FBD051,DFAAFF,F29CB7,522A6F,222023|85:F3F5F5,355A4D,22443E,143531,032324|88:FF5C8D,85A3B2,732553,1E3442,142030,000000|95:F2F3F7,938D7D,3C6B6D,145C66,034E5A,022B36|116:F9F4EF,FFE500,006CA1,5D1F1E,301885,110044|126:F2F2F2,A9442C,943B24,652416,441B13,241A19|129:FDFAF1,F5E5CE,DDBBFF,E5C1A3,275779,4D213D|136:F5F4ED,D3CABF,F0B169,BB1122,005522,0F261F|137:F5F4ED,CF9F52,4A2125,24313D,123524,15151C|142:440413,211E2A,16161D,040201|148:E1DED9,A1CAC4,E4B55D,755468,004466,000435|150:F7F7F7,E6E5E4,C8CED6,D4CAC5,736A86,272A3B|151:63848D,8B6C64,7B4C53,5D535B,62464C|152:F4F1EB,E5DAD6,BCB6CB,2B888D,113366,080813|153:F8F4ED,F8E462,C6D6D7,E35C38,2A4B5F,001B2E|154:F5F0F1,F89171,BCA5AD,412A7A,2B1B4B,181818|155:FFF8EE,F9D06E,CBA792,245336,4A3C62,112A12|156:FAF0EA,E2D5C2,F4A384,486D83,7A5063,4A2C3F|157:F6F4F0,CED2AB,CB5C5B,155D66,5C2C45,11353F|158:F8F4EC,E2D8C3,EFC87D,C5C6B3,4F531F,341D02|159:FAF8F6,FEDCC3,9FBBC3,811D45,323477,161E34|160:F0FAF2,D6D9D8,C7CEE8,D0D34D,157954,21263A|161:FAF4F0,FBD5BD,C7C2CE,8B83D9,463699,262335|162:F2F3F4,DED1C6,A77693,985672,174871,0F2D4D|163:F0EEEB,BAC5BB,D1B9AB,F73D37,4F5A51,431705|164:FAEFEE,CDBBB9,E34B26,49747F,1C4D5C,441111|165:F0EFED,CDE0E1,E3CCDC,008292,B3446C,32127A|167:F8F6F5,DFD3CA,F7B732,726259,840804,16110D|168:F5F5F5,D9DBDD,EFD7AB,C04E01,12403C,060B14|169:EDEAE2,C8C1C9,2D3C44|170:F9F3E7,EEB550,8822CC,7B2039,440099,3F012C|194:EEECE7,D7D0E1,F77FBE,4B61D1,65318E,220088|206:F9F2E8,DDFF55,C0D6EA,C5C0C9,11425D,002233|208:F6F6F6,E0DDD5,ECAA11,4FB3B3,B83381,3F1D50|217:F2F2ED,FADE79,9FC1E5,E56024,1C2E63,051040|218:F4F6FA,DACFBA,FFC100,3D9973,192961,111122|219:F7F5EC,DBC1DE,6AB9BB,7D623C,1A2421,060606|220:FBFAE8,C2D5DA,E2B051,A13D2D,18576C,202F4B|221:F3F3F2,E7E2DD,F3CA6C,3973C0,66033C,0F0B0A|222:F8FCFF,FFC782,F2A3BD,C14D36,177B4D,001146|223:EBEBE9,DFC0AD,E8A784,9D4542,114A6B,001B2E|224:F9F9F9,EAAA96,DE6A41,8A877B,715B2E,201B20|225:EEEE77,EADFD0,6ADC99,F77FBE,6A31CA,1C1B1A|226:F9F5E4,CABAA8,A24A3F,4D5AAF,007351,4B2D2A|228:FAF4F0,DFD4C4,ABB486,A36B4B,334D41,162825|229:F6F4F5,E8D9CE,FBCA69,E45E32,672746,331233|230:FFFFFF,F3E9BD,BDA17F,DD5544,76856A,292B31|231:F7F5EC,B8E100,B2A69A,1B8188,1C3B42,0F1519|232:F8F5E9,F0CC50,B2A5D3,16B8F3,00844B,292D74|244:F2F0E1,F9C982,A9BBBC,AF5B46,204242,341515|246:EEEBE4,A1AEB1,FE8449,0F445C,711A00,1C1E21|248:E3E3DC,BEBEC4,F392A0,3D34A5,4C1050,202030|252:EDEEEF,F5D752,C9CACA,85B0C4,36576A,161820|253:FFF9F5,FBEFD0,9AE37D,FA8C4F,154406,680C08|254:F4F2F4,ECBCB2,EAAA62,A8B1D7,922724,051040|255:FAEFE9,D5BDA4,9D892E,495D39,73372D,251B19|256:FAF0EA,D5BDA4,9D892E,495D39,73372D,251B19|257:F9F9F9,F4EFE1,D4C477,B18A56,9D4531,071037|258:F8EDE0,FECF24,E2B5A6,FC5A57,26604F,10252A|259:F0EFED,E0DEB8,BAD3C7,ED9181,017C85,222233|260:F9F4F1,C8FD3D,DFC5FE,FF7011,229059,640125|261:FBF5F0,DBD9E1,F56C73,BF77F6,413C7B,25212A|262:FFF5EE,FFCE79,C3DCD5,EC7A93,116356,02273A|263:FFF4EB,EFE2C5,DEC371,95B388,C2452D,21421E|264:FAF7EB,D3E0DE,D2BA83,A7884A,6A1F44,391531|265:F6F4F0,EBE1C9,AEC3C4,F34723,841B2D,0A2538|266:F8F4EC,F3D19F,ADB6AC,C74375,9E194D,1D2951|267:F0EEEB,E8C77A,B9A5BD,355E4B,234537,10252A".split('|').map(s=>{const[n,c]=s.split(':');const cs=c.split(',');return{id:'mp'+n,name:'No. '+n.padStart(3,'0'),tags:['mindful'],interp:'linear',space:'oklab',stops:cs.map((h,i)=>({p:i/(cs.length-1),c:'#'+h}))}});
const $=id=>document.getElementById(id),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const h2r=h=>{let s=h.replace('#','');if(s.length===3)s=[...s].map(c=>c+c).join('');const n=parseInt(s,16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const r2h=c=>'#'+c.map(x=>Math.round(cl(x)*255).toString(16).padStart(2,'0')).join('').toUpperCase();
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,gam=c=>c<=.0031308?12.92*c:1.055*Math.max(c,0)**(1/2.4)-.055;
function lab(rgb){const[r,g,b]=rgb.map(lin);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function unlab([L,A,B]){const l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3;
return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(gam)}
function hsv([r,g,b]){const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;if(d){h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h/=6;if(h<0)h+=1}return[h,M?d/M:0,M]}
function rgbOf(h,s,v){const f=n=>{const k=(n+h*6)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return[f(5),f(3),f(1)]}
const TO={srgb:c=>c,linear:c=>c.map(lin),oklab:lab},FROM={srgb:c=>c,linear:c=>c.map(gam),oklab:unlab};
const sorted=s=>[...s].sort((a,b)=>a.p-b.p);
function sampler(g){const S=sorted(g.stops),V=S.map(s=>TO[g.space](h2r(s.c))),n=S.length;
return t=>{if(t<=S[0].p)return h2r(S[0].c);if(t>=S[n-1].p)return h2r(S[n-1].c);let i=0;while(i<n-2&&t>=S[i+1].p)i++;
const d=S[i+1].p-S[i].p,u=d>0?(t-S[i].p)/d:0;if(g.interp==='constant')return h2r(S[i].c);
const P=k=>V[cl(k,0,n-1)],p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);let w;const u2=u*u,u3=u2*u;
if(g.interp==='linear'||g.interp==='ease'){const e=g.interp==='ease'?u2*(3-2*u):u;w=[0,1-e,e,0]}
else if(g.interp==='cardinal')w=[(-u3+2*u2-u)/2,(3*u3-5*u2+2)/2,(-3*u3+4*u2+u)/2,(u3-u2)/2];
else w=[(1-u)**3/6,(3*u3-6*u2+4)/6,(-3*u3+3*u2+3*u+1)/6,u3/6];
return FROM[g.space]([0,1,2].map(j=>w[0]*p0[j]+w[1]*p1[j]+w[2]*p2[j]+w[3]*p3[j]))}}
const pct=p=>(+(p*100).toFixed(1))+'%';
function bake(g,n){const f=sampler(g);return Array.from({length:n},(_,i)=>({p:i/(n-1),c:r2h(f(i/(n-1)))}))}
function css(g,dir='90deg'){const S=sorted(g.stops),n=S.length;
if(g.interp==='constant')return`linear-gradient(${dir}, ${S.map((s,i)=>`${s.c} ${pct(i?s.p:0)} ${pct(i<n-1?S[i+1].p:1)}`).join(', ')})`;
if(g.interp==='linear'){const sp=g.space==='oklab'?' in oklab':g.space==='linear'?' in srgb-linear':'';return`linear-gradient(${dir}${sp}, ${S.map(s=>`${s.c} ${pct(s.p)}`).join(', ')})`}
return`linear-gradient(${dir}, ${bake(g,24).map(s=>`${s.c} ${pct(s.p)}`).join(', ')})`}
const OK=CSS.supports('background','linear-gradient(in oklab,red,blue)');
const bg=g=>OK?css(g):`linear-gradient(90deg, ${bake(g,16).map(s=>s.c).join(', ')})`;
function py(g){const exact=g.interp==='constant'||g.space==='linear',S=exact?sorted(g.stops):bake(g,24),nm=(g.name||'Gradient').replace(/[^\w .-]/g,'');
const M={linear:'LINEAR',ease:'EASE',constant:'CONSTANT',bspline:'B_SPLINE',cardinal:'CARDINAL'};
return`import bpy

# ${nm}: adds a Color Ramp node to the active object's material.
${exact?'':'# Baked to 24 stops so Blender matches the '+g.space+' blend shown here.\n'}stops = [
${S.map(s=>`    (${s.p.toFixed(4)}, (${h2r(s.c).map(v=>lin(v).toFixed(5)).join(', ')}, 1.0)),`).join('\n')}
]
mat = bpy.context.active_object.active_material
mat.use_nodes = True
node = mat.node_tree.nodes.new("ShaderNodeValToRGB")
node.label = "${nm}"
ramp = node.color_ramp
ramp.interpolation = "${exact?M[g.interp]:'LINEAR'}"
ramp.color_mode = "RGB"
els = ramp.elements
els[0].position, els[0].color = stops[0]
els[1].position, els[1].color = stops[-1]
for p, c in stops[1:-1]:
    els.new(p).color = c
`}
const json=g=>JSON.stringify({name:g.name||'',tags:g.tags||[],interpolation:g.interp,space:g.space,stops:sorted(g.stops).map(s=>({position:+s.p.toFixed(4),color:s.c}))},null,2);
const parseTags=t=>[...new Set(t.split(/[\s,]+/).map(x=>x.replace(/^#+/,'').toLowerCase().replace(/[^\p{L}\p{N}_-]/gu,'')).filter(Boolean))];
// state
let st={name:'',tags:[],interp:'linear',space:'oklab',stops:[{p:0,c:'#1B2350'},{p:1,c:'#FFB27A'}],id:null,picks:[]},sel=0,hist=[],hi=-1,tab='css',srcName='';
const toast=$('toast');let tm;const say=t=>{toast.textContent=t;toast.style.opacity=1;clearTimeout(tm);tm=setTimeout(()=>toast.style.opacity=0,1500)};
function commit(){const s=JSON.stringify(st);if(s===hist[hi])return;hist=hist.slice(0,hi+1);hist.push(s);if(hist.length>200)hist.shift();hi=hist.length-1;$('undo').disabled=hi<1;$('redo').disabled=true;try{localStorage.setItem('gc-draft',s)}catch{}}
function go(d){const j=hi+d;if(j<0||j>=hist.length)return;hi=j;st=JSON.parse(hist[hi]);st.picks=st.picks||[];sel=Math.min(sel,st.stops.length-1);$('undo').disabled=hi<1;$('redo').disabled=hi>=hist.length-1;render();drawLine()}
const ramp=$('ramp'),hds=$('hds');
function drawRamp(){const w=Math.max(2,Math.round(ramp.clientWidth*(devicePixelRatio||1))),x=ramp.getContext('2d');ramp.width=w;ramp.height=1;const f=sampler(st),im=x.createImageData(w,1);
for(let i=0;i<w;i++){const c=f(i/(w-1));im.data.set([...c.map(v=>Math.round(cl(v)*255)),255],i*4)}x.putImageData(im,0,0);$('top').style.background=bg(st)}
function handles(){hds.innerHTML=st.stops.map((s,i)=>`<button class="hs${i===sel?' on':''}" data-i="${i}" style="left:${s.p*100}%;background:${s.c}" aria-label="Stop ${i+1}, ${s.c} at ${s.p.toFixed(2)}. Enter opens the color picker"></button>`).join('')}
function fields(){const s=st.stops[sel],rk=sorted(st.stops).indexOf(s);$('si').textContent=`${rk+1} of ${st.stops.length}`;
if(document.activeElement!==$('pos'))$('pos').value=s.p.toFixed(3);$('sw').style.background=s.c;if(document.activeElement!==$('hex'))$('hex').value=s.c;$('del').disabled=st.stops.length<3}
function out(){$('out').textContent=tab==='css'?'background: '+css(st)+';':tab==='hex'?sorted(st.stops).map(s=>s.c).join('\n'):tab==='py'?py(st):json(st)}
const isMine=()=>mine.some(g=>g.id===st.id);
function render(){$('interp').value=st.interp;$('space').value=st.space;if(document.activeElement!==$('nm'))$('nm').value=st.name;if(document.activeElement!==$('tags'))$('tags').value=(st.tags||[]).map(t=>'#'+t).join(' ');
$('save').textContent=isMine()?'Save changes':'Save to collection';$('saven').hidden=!isMine();$('clr').hidden=!st.picks.length;drawRamp();handles();fields();out();if(!$('cp').hidden)cpSync()}
const live=()=>{drawRamp();fields();out()};
// ramp handles
let drag=null,moved=false;
hds.addEventListener('pointerdown',e=>{const b=e.target.closest('.hs');if(!b)return;sel=+b.dataset.i;drag=b;moved=false;b.setPointerCapture(e.pointerId);hds.querySelectorAll('.hs').forEach(h=>h.classList.toggle('on',h===b));fields();if(!$('cp').hidden)cpOpen()});
hds.addEventListener('pointermove',e=>{if(!drag)return;const r=ramp.getBoundingClientRect(),p=+cl((e.clientX-r.left)/r.width).toFixed(4);if(!moved&&Math.abs(p-st.stops[sel].p)*r.width<3)return;moved=true;st.stops[sel].p=p;drag.style.left=p*100+'%';live();if(!$('cp').hidden)cpPlace()});
const end=()=>{if(!drag)return;drag=null;if(moved){commit();handles()}else cpOpen();hds.querySelector(`[data-i="${sel}"]`)?.focus()};
hds.addEventListener('pointerup',end);hds.addEventListener('pointercancel',()=>{drag=null});
hds.addEventListener('keydown',e=>{const b=e.target.closest('.hs');if(!b)return;sel=+b.dataset.i;const s=st.stops[sel],d=e.shiftKey?.1:.01;
if(e.key==='ArrowLeft'||e.key==='ArrowRight'){s.p=+cl(s.p+(e.key==='ArrowLeft'?-d:d)).toFixed(4);e.preventDefault()}else if(e.key==='Delete'||e.key==='Backspace'){rem();e.preventDefault();return}else if(e.key==='Enter'){e.preventDefault();cpOpen();return}else return;
commit();handles();live();hds.querySelector(`[data-i="${sel}"]`).focus()});
ramp.addEventListener('pointerdown',e=>{const r=ramp.getBoundingClientRect(),p=+cl((e.clientX-r.left)/r.width).toFixed(4);st.stops.push({p,c:r2h(sampler(st)(p))});sel=st.stops.length-1;commit();render()});
function rem(){if(st.stops.length<3)return;st.stops.splice(sel,1);sel=Math.min(sel,st.stops.length-1);commit();render();cpClose()}
$('del').onclick=rem;
$('add').onclick=()=>{const S=sorted(st.stops);let k=0;for(let i=1;i<S.length-1;i++)if(S[i+1].p-S[i].p>S[k+1].p-S[k].p)k=i;const p=+((S[k].p+S[k+1].p)/2).toFixed(4);st.stops.push({p,c:r2h(sampler(st)(p))});sel=st.stops.length-1;commit();render()};
$('flip').onclick=()=>{st.stops.forEach(s=>s.p=+(1-s.p).toFixed(4));commit();render()};
$('even').onclick=()=>{const S=sorted(st.stops);S.forEach((s,i)=>s.p=+(i/(S.length-1)).toFixed(4));commit();render()};
$('interp').onchange=e=>{st.interp=e.target.value;commit();render()};$('space').onchange=e=>{st.space=e.target.value;commit();render()};
$('pos').onchange=e=>{const v=parseFloat(e.target.value);if(isNaN(v))return;st.stops[sel].p=cl(v);commit();render()};
const okHex=v=>{v=v.trim();if(!v.startsWith('#'))v='#'+v;return/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?r2h(h2r(v)):null};
$('hex').onchange=e=>{const v=okHex(e.target.value);if(!v){fields();return}st.stops[sel].c=v;commit();render()};
$('sw').onclick=()=>$('cp').hidden?cpOpen():cpClose();
$('nm').oninput=e=>{st.name=e.target.value;out()};$('nm').onchange=commit;
$('tags').onchange=e=>{st.tags=parseTags(e.target.value);commit();render()};
$('undo').onclick=()=>go(-1);$('redo').onclick=()=>go(1);
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;$('tabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));out()};
async function copy(t,msg){try{await navigator.clipboard.writeText(t);say(msg)}catch{say('Copy was blocked, select the text instead')}}
$('copy').onclick=()=>copy($('out').textContent,'Copied '+({css:'CSS',hex:'hex codes',py:'Blender Python',json:'JSON'})[tab]);
$('impb').onclick=()=>{const t=$('imp').value,m=[...t.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b(?:\s+(-?[\d.]+)%)?/gi)];if(m.length<2){say('Need at least two hex colors');return}
const ps=m.map(x=>x[2]!=null?cl(parseFloat(x[2])/100):null);st.stops=m.map((x,i)=>({p:ps[i]??i/(m.length-1),c:r2h(h2r(x[1]))}));st.id=null;st.picks=[];sel=0;
if(/in oklab/i.test(t))st.space='oklab';else if(/linear-gradient/i.test(t))st.space='srgb';st.interp='linear';commit();render();drawLine();$('imp').value='';say('Imported '+m.length+' stops')};
// Blender-style color picker
const cp=$('cp'),wh=$('wh'),vb=$('vb');let hv=[0,0,1],cpMode='hsv',wheelImg=null;
function wheel(){const S=wh.width,x=wh.getContext('2d'),im=x.createImageData(S,S),R=S/2;for(let y=0;y<S;y++)for(let i=0;i<S;i++){const dx=i-R+.5,dy=R-y-.5,d=Math.hypot(dx,dy)/R;if(d>1)continue;let h=Math.atan2(dy,dx)/(2*Math.PI);if(h<0)h+=1;const c=rgbOf(h,d,1),a=Math.min(1,(1-d)*R);im.data.set([c[0]*255,c[1]*255,c[2]*255,a*255],(y*S+i)*4)}wheelImg=im}
function cpDraw(){if(!wheelImg)wheel();const S=wh.width,R=S/2,x=wh.getContext('2d');x.putImageData(wheelImg,0,0);if(hv[2]<1){x.fillStyle=`rgba(0,0,0,${(1-hv[2])*.85})`;x.beginPath();x.arc(R,R,R,0,7);x.fill()}
const a=hv[0]*2*Math.PI,px=R+Math.cos(a)*hv[1]*R,py=R-Math.sin(a)*hv[1]*R;x.lineWidth=4;x.strokeStyle='#000';x.beginPath();x.arc(px,py,12,0,7);x.stroke();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();
const v=vb.getContext('2d'),H=vb.height,g=v.createLinearGradient(0,0,0,H);g.addColorStop(0,r2h(rgbOf(hv[0],hv[1],1)));g.addColorStop(1,'#000');v.fillStyle=g;v.fillRect(0,0,vb.width,H);const y=(1-hv[2])*H;v.fillStyle='#fff';v.fillRect(0,y-3,vb.width,6);v.strokeStyle='#000';v.strokeRect(1,y-4,vb.width-2,8)}
function slRows(){const c=rgbOf(...hv),R=cpMode==='rgb'?[['R',0,c[0],t=>r2h([t,c[1],c[2]])],['G',1,c[1],t=>r2h([c[0],t,c[2]])],['B',2,c[2],t=>r2h([c[0],c[1],t])]]:[['H',0,hv[0],t=>r2h(rgbOf(t,1,1))],['S',1,hv[1],t=>r2h(rgbOf(hv[0],t,hv[2]))],['V',2,hv[2],t=>r2h(rgbOf(hv[0],hv[1],t))]];return R}
function slBuild(){$('sl').innerHTML=slRows().map(([l,i])=>`<label class="sr"><span>${l}</span><input type="range" min="0" max="1" step="0.001" data-i="${i}" aria-label="${l}"><input type="number" min="0" max="1" step="0.01" data-n="${i}" aria-label="${l} value"></label>`).join('');cpSync()}
function cpSync(){const rows=slRows(),s=$('sl');rows.forEach(([l,i,v,f])=>{const r=s.querySelector(`[data-i="${i}"]`),n=s.querySelector(`[data-n="${i}"]`);if(!r)return;r.value=v;if(document.activeElement!==n)n.value=v.toFixed(3);
r.style.background=l==='H'?`linear-gradient(90deg,${[0,1,2,3,4,5,6].map(k=>f(k/6)).join(',')})`:`linear-gradient(90deg,${f(0)},${f(.5)},${f(1)})`});if(document.activeElement!==$('cph'))$('cph').value=st.stops[sel].c;cpDraw()}
function cpSet(c,fromHsv){st.stops[sel].c=c;if(!fromHsv){const n=hsv(h2r(c));if(n[1]===0||n[2]===0)n[0]=hv[0];if(n[2]===0)n[1]=hv[1];hv=n}live();const h=hds.querySelector(`[data-i="${sel}"]`);if(h)h.style.background=c;cpSync();drawLine()}
const fromHv=()=>cpSet(r2h(rgbOf(...hv)),1);
function cpPlace(){const W=$('rampw').clientWidth,w=cp.offsetWidth||300;cp.style.left=cl(13+st.stops[sel].p*(W-26)-w/2,0,Math.max(0,W-w))+'px';cp.style.top=(ramp.offsetHeight+44)+'px'}
function cpOpen(){hv=hsv(h2r(st.stops[sel].c));cp.hidden=false;slBuild();cpPlace()}
function cpClose(){if(cp.hidden)return;cp.hidden=true;commit();render()}
$('cpx').onclick=cpClose;
$('cpm').onclick=e=>{const b=e.target.closest('button');if(!b)return;cpMode=b.dataset.m;$('cpm').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));slBuild()};
$('sl').addEventListener('input',e=>{const t=e.target,i=+(t.dataset.i??t.dataset.n),v=cl(parseFloat(t.value));if(isNaN(v))return;if(cpMode==='hsv'){hv[i]=v;fromHv()}else{const c=rgbOf(...hv);c[i]=v;cpSet(r2h(c))}});
$('sl').addEventListener('change',commit);
$('cph').onchange=e=>{const v=okHex(e.target.value);if(v){cpSet(v);commit()}else cpSync()};
let wd=null;const wpt=(e,el)=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
const wmove=e=>{if(wd==='w'){const[u,v]=wpt(e,wh),dx=u-.5,dy=.5-v;let h=Math.atan2(dy,dx)/(2*Math.PI);if(h<0)h+=1;hv[0]=h;hv[1]=cl(Math.hypot(dx,dy)*2)}else if(wd==='v')hv[2]=cl(1-wpt(e,vb)[1]);fromHv()};
[[wh,'w'],[vb,'v']].forEach(([el,k])=>{el.addEventListener('pointerdown',e=>{wd=k;el.setPointerCapture(e.pointerId);wmove(e)});el.addEventListener('pointermove',e=>{if(wd===k)wmove(e)});el.addEventListener('pointerup',()=>{wd=null;commit()})});
document.addEventListener('pointerdown',e=>{if(!cp.hidden&&!cp.contains(e.target)&&!hds.contains(e.target)&&e.target!==$('sw'))cpClose()});
// viewer
const pic=$('pic'),ov=$('ov'),px2=pic.getContext('2d',{willReadFrequently:true});let W=900,H=560,px,line={A:{x:450,y:24},B:{x:450,y:400}},mode='line',spaceDown=false;
function sample(){const g=px2.createLinearGradient(0,0,0,H);[[0,'#141a3f'],[.3,'#4b3a78'],[.55,'#d8698a'],[.7,'#ffb27a'],[.74,'#ffd9a0']].forEach(([o,c])=>g.addColorStop(o,c));px2.fillStyle=g;px2.fillRect(0,0,W,H);
const s=px2.createRadialGradient(610,395,10,610,395,120);s.addColorStop(0,'#fff6d8');s.addColorStop(.35,'#ffe2a8cc');s.addColorStop(1,'#ffb27a00');px2.fillStyle=s;px2.fillRect(0,0,W,H);
[['#5a3a66',[[0,380],[160,330],[330,372],[520,318],[720,366],[900,330]]],['#352446',[[0,430],[200,392],[420,440],[640,396],[900,432]]],['#1a1226',[[0,480],[260,452],[560,492],[900,458]]]].forEach(([c,pts])=>{px2.fillStyle=c;px2.beginPath();px2.moveTo(0,H);pts.forEach(([x,y],i)=>{if(!i)px2.lineTo(x,y);else{const[a,b]=pts[i-1];px2.quadraticCurveTo(a+(x-a)/2,Math.min(b,y)-24,x,y)}});px2.lineTo(W,H);px2.fill()});
px=px2.getImageData(0,0,W,H).data}
function avg(x0,y0,w){let r=0,g=0,b=0,c=0;const s=Math.max(1,w/3);for(let i=-w;i<=w;i+=s)for(let j=-w;j<=w;j+=s){const x=Math.round(x0+i),y=Math.round(y0+j);if(x<0||y<0||x>=W||y>=H)continue;const k=(y*W+x)*4;r+=px[k];g+=px[k+1];b+=px[k+2];c++}return c?[r/c/255,g/c/255,b/c/255]:[0,0,0]}
function samp(n,A=line.A,B=line.B){const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,w=+$('wid').value,s2=Math.max(1,w/3),o=[];
for(let i=0;i<n;i++){const t=i/(n-1);let r=0,g=0,b=0,c=0;for(let k=-w;k<=w;k+=s2){const x=Math.round(A.x+dx*t+nx*k),y=Math.round(A.y+dy*t+ny*k);if(x<0||y<0||x>=W||y>=H)continue;const j=(y*W+x)*4;r+=px[j];g+=px[j+1];b+=px[j+2];c++}o.push(c?[r/c/255,g/c/255,b/c/255]:[0,0,0])}
return o.map((_,i)=>{const a=o.slice(Math.max(0,i-2),i+3);return[0,1,2].map(j=>a.reduce((s,v)=>s+v[j],0)/a.length)})}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function fit(S,K){const L=S.map(lab),n=S.length,ch=[0,n-1];while(ch.length<K){let best=0,bj=-1;for(let s=0;s<ch.length-1;s++){const a=ch[s],b=ch[s+1];for(let j=a+1;j<b;j++){const u=(j-a)/(b-a),e=dist(L[j],L[a].map((v,q)=>v+(L[b][q]-v)*u));if(e>best){best=e;bj=j}}}if(bj<0||best<.004)break;ch.push(bj);ch.sort((a,b)=>a-b)}
return ch.map(j=>({p:+(j/(n-1)).toFixed(4),c:r2h(S[j])}))}
function drawLine(){const{A,B}=line,sc=W/(pic.clientWidth||W),pk=st.picks.length>0;['ln','ln2','hA','hB'].forEach(id=>$(id).style.display=pk?'none':'');
['ln','ln2'].forEach(id=>{const l=$(id);l.setAttribute('x1',A.x);l.setAttribute('y1',A.y);l.setAttribute('x2',B.x);l.setAttribute('y2',B.y)});
[['hA',A],['hB',B]].forEach(([id,P])=>{const c=$(id);c.setAttribute('cx',P.x);c.setAttribute('cy',P.y);c.setAttribute('r',9*sc)});
$('dots').innerHTML=pk?st.picks.map((q,i)=>`<circle cx="${q.x}" cy="${q.y}" r="${10*sc}" fill="${q.c}" stroke="#fff" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="${q.x+14*sc}" y="${q.y-10*sc}" style="font-size:${14*sc}px;stroke-width:${3*sc}px">${i+1}</text>`).join('')
:st.stops.map(s=>`<circle cx="${A.x+(B.x-A.x)*s.p}" cy="${A.y+(B.y-A.y)*s.p}" r="${6*sc}" fill="${s.c}" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('');
const R=$('raw'),x=R.getContext('2d'),im=x.createImageData(400,1),S=pk?bake(st,400).map(s=>h2r(s.c)):samp(400);S.forEach((c,i)=>im.data.set([...c.map(v=>Math.round(v*255)),255],i*4));x.putImageData(im,0,0)}
function extract(){st.stops=fit(samp(160),+$('k').value);st.interp='linear';st.space='oklab';st.id=null;st.picks=[];st.name='';st.tags=[];sel=Math.min(sel,st.stops.length-1);render();drawLine()}
function fromPicks(){const P=st.picks,n=P.length;st.stops=n>1?P.map((q,i)=>({p:+(i/(n-1)).toFixed(4),c:q.c})):[{p:0,c:P[0].c},{p:1,c:P[0].c}];sel=st.stops.length-1}
function pickAt(p){if(!st.picks.length){st.id=null;st.name='';st.tags=[]}st.picks.push({x:Math.round(p.x),y:Math.round(p.y),c:r2h(avg(p.x,p.y,+$('wid').value))});fromPicks();commit();render();drawLine()}
function autoLine(){const m=Math.min(W,H)*.04;let best=-1;for(let a=0;a<8;a++){const t=a*Math.PI/8,c=Math.cos(t),s=Math.sin(t),r=Math.min(Math.abs(c)>1e-6?(W/2-m)/Math.abs(c):1e9,Math.abs(s)>1e-6?(H/2-m)/Math.abs(s):1e9),A={x:W/2-c*r,y:H/2-s*r},B={x:W/2+c*r,y:H/2+s*r};
const L=samp(48,A,B).map(lab);let sc=dist(L[0],L[47]);for(let i=1;i<48;i++){const d=dist(L[i],L[i-1]);sc+=d>.05?-1.5*d:.5*d}if(sc>best){best=sc;line={A,B}}}}
function setImage(im,name){const s=Math.min(1,1600/Math.max(im.width,im.height));W=Math.max(2,Math.round(im.width*s));H=Math.max(2,Math.round(im.height*s));pic.width=W;pic.height=H;ov.setAttribute('viewBox',`0 0 ${W} ${H}`);px2.drawImage(im,0,0,W,H);px=px2.getImageData(0,0,W,H).data;srcName=name||'';
autoLine();extract();commit();$('srcnote').textContent=(name||'Your image')+'. Hold Shift or Space and click colors in order, or drag across it to read a line. Auto line picks the direction with the most color change.'}
// image list
let imgs=[],cur=-1;
function strip(){const s=$('strip');s.hidden=!imgs.length;s.innerHTML=imgs.map((m,i)=>`<button class="${i===cur?'on':''}" data-i="${i}" title="${esc(m.name)}" aria-label="Open ${esc(m.name)}"><img src="${m.url}" alt="" loading="lazy"></button>`).join('');
$('cnt').textContent=imgs.length?`${cur+1} / ${imgs.length}`:'Sample';$('prev').disabled=cur<1;$('next').disabled=cur>=imgs.length-1;s.querySelector('.on')?.scrollIntoView({block:'nearest',inline:'nearest'})}
function openImg(i){if(i<0||i>=imgs.length)return;cur=i;const m=imgs[i],im=new Image();im.onload=()=>setImage(im,m.name);im.onerror=()=>say('Could not read '+m.name);im.src=m.url;strip()}
function addFiles(fs){const a=[...fs].filter(f=>/^image\//.test(f.type)||/\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name)).sort((a,b)=>(a.webkitRelativePath||a.name).localeCompare(b.webkitRelativePath||b.name,undefined,{numeric:true}));if(!a.length){say('No images found there');return}
const at=imgs.length;a.forEach(f=>imgs.push({name:f.name,url:URL.createObjectURL(f)}));openImg(at);say(a.length+(a.length>1?' images added':' image added'))}
$('files').onchange=e=>{addFiles(e.target.files);e.target.value=''};$('dir').onchange=e=>{addFiles(e.target.files);e.target.value=''};
$('strip').onclick=e=>{const b=e.target.closest('button');if(b)openImg(+b.dataset.i)};
$('prev').onclick=()=>openImg(cur-1);$('next').onclick=()=>openImg(cur+1);
$('big').onclick=e=>{const on=$('work').classList.toggle('big');e.currentTarget.setAttribute('aria-pressed',on);requestAnimationFrame(()=>{drawRamp();drawLine()})};
document.addEventListener('paste',e=>{if(e.target.matches?.('input[type=text],input[type=search]'))return;const f=[...(e.clipboardData?.files||[])].filter(f=>/^image\//.test(f.type));if(f.length){e.preventDefault();addFiles(f)}});
const dz=$('drop');document.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('over')});document.addEventListener('dragleave',e=>{if(!e.relatedTarget)dz.classList.remove('over')});
document.addEventListener('drop',async e=>{e.preventDefault();dz.classList.remove('over');const dt=e.dataTransfer;if(!dt)return;const ents=[...(dt.items||[])].map(i=>i.webkitGetAsEntry?.()).filter(Boolean),fl=[...dt.files],out=[];
if(!ents.some(x=>x.isDirectory)){addFiles(fl);return}
const walk=async en=>{if(en.isFile)await new Promise(r=>en.file(f=>{out.push(f);r()},()=>r()));else if(en.isDirectory){const rd=en.createReader();let b;do{b=await new Promise(r=>rd.readEntries(r,()=>r([])));for(const x of b)await walk(x)}while(b.length)}};
for(const x of ents)await walk(x);addFiles(out)});
$('auto').onclick=()=>{autoLine();extract();commit()};
$('clr').onclick=()=>{st.picks=[];commit();render();drawLine()};
$('mode').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;$('mode').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));ov.style.cursor=mode==='pick'?'copy':'crosshair'};
const typing=t=>t.matches?.('input,select,textarea,button');
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!typing(e.target)){spaceDown=true;ov.style.cursor='copy';e.preventDefault();return}
if(e.key==='Shift')ov.style.cursor='copy';
if(e.key==='Escape'&&!cp.hidden){cpClose();return}
if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)&&!e.target.matches('input[type=text],input[type=search],input[type=number]')){e.preventDefault();go(e.key.toLowerCase()==='y'||e.shiftKey?1:-1);return}
if(!typing(e.target)&&!e.ctrlKey&&!e.metaKey){if(e.key==='['||e.key==='ArrowLeft')openImg(cur-1);else if(e.key===']'||e.key==='ArrowRight')openImg(cur+1)}});
document.addEventListener('keyup',e=>{if(e.code==='Space')spaceDown=false;if(e.code==='Space'||e.key==='Shift')ov.style.cursor=mode==='pick'?'copy':'crosshair'});
let ld=null;const ipt=e=>{const r=ov.getBoundingClientRect();return{x:cl((e.clientX-r.left)/r.width*W,0,W-1),y:cl((e.clientY-r.top)/r.height*H,0,H-1)}};
ov.addEventListener('pointerdown',e=>{const p=ipt(e);if(mode==='pick'||e.shiftKey||spaceDown){pickAt(p);return}const k=e.target.dataset?.k;if(k&&!st.picks.length)ld=k;else{line={A:p,B:{...p}};ld='B'}ov.setPointerCapture(e.pointerId)});
ov.addEventListener('pointermove',e=>{if(!ld)return;line[ld]=ipt(e);if(Math.hypot(line.A.x-line.B.x,line.A.y-line.B.y)>3)extract();else drawLine()});
const lend=()=>{if(!ld)return;ld=null;if(Math.hypot(line.A.x-line.B.x,line.A.y-line.B.y)>3)commit()};ov.addEventListener('pointerup',lend);ov.addEventListener('pointercancel',lend);
$('k').oninput=e=>{$('kv').textContent=e.target.value;if(!st.picks.length)extract()};$('k').onchange=commit;
$('wid').oninput=e=>{$('wv').textContent=e.target.value;if(!st.picks.length)extract()};$('wid').onchange=commit;
// collection
let mine=[],db=null,col=null,tagOn='';try{mine=JSON.parse(localStorage.getItem('gc-saved')||'[]')}catch{}
const item=(g,own,no)=>`<div class="it${no?' rk':''}" data-id="${esc(g.id)}">${no?`<button class="hd" aria-label="Move ${esc(g.name)}, number ${no}. Use the up and down arrow keys" title="Drag to reorder">⠿</button><b class="no mono">${no}</b>`:''}<button class="gr" data-id="${esc(g.id)}" style="background:${bg(g)}" title="${esc(g.src||'')}" aria-label="Load ${esc(g.name)}"><span>${esc(g.name)}${(g.tags||[]).length?`<i>${g.tags.map(t=>'#'+esc(t)).join(' ')}</i>`:''}</span></button>${starRow(g,own)}${own?`<button class="x" data-x="${esc(g.id)}" aria-label="Delete ${esc(g.name)}">×</button>`:''}</div>`;
function lib(){const q=$('q').value.trim().toLowerCase().replace(/^#/,''),m=g=>(!tagOn||(g.tags||[]).includes(tagOn))&&(!q||g.name.toLowerCase().includes(q)||(g.tags||[]).some(t=>t.includes(q))||g.stops.some(s=>s.c.toLowerCase().includes(q)));
const tags=[...new Set([...mine.flatMap(g=>g.tags||[]),'mindful'])].sort();$('tagf').innerHTML=tags.map(t=>`<button data-tag="${esc(t)}" aria-pressed="${t===tagOn}">#${esc(t)}</button>`).join('');
if(ranking){const full=ranked(pool()),a=full.filter(m),pos=new Map(full.map((g,i)=>[g.id,i+1]));$('mineh').textContent='Your ranking, favorite first';$('mine').classList.add('rkl');
$('mine').innerHTML=a.length?a.map(g=>item(g,mine.includes(g),pos.get(g.id))).join(''):`<p class="note">${full.length?'Nothing in your ranking matches.':'Nothing to rank yet. Save a gradient or star a preset and it joins the ranking.'}</p>`;$('pre').innerHTML='';$('preh').hidden=true;$('n').textContent=a.length+' shown';return}
$('mineh').textContent='Yours';$('mine').classList.remove('rkl');
const a=order(mine.filter(m)),b=order(PRE.filter(m));$('mine').innerHTML=a.length?a.map(g=>item(g,1)).join(''):`<p class="note">${mine.length?'None of yours match.':'Nothing saved yet. Name a ramp, add a few tags and press Save to collection.'}</p>`;$('pre').innerHTML=b.map(g=>item(g,0)).join('');$('preh').hidden=!b.length;$('n').textContent=(a.length+b.length)+' shown'}
$('q').oninput=lib;$('tagf').onclick=e=>{const b=e.target.closest('[data-tag]');if(!b)return;tagOn=tagOn===b.dataset.tag?'':b.dataset.tag;lib()};
const valid=g=>g&&typeof g.id==='string'&&typeof g.name==='string'&&Array.isArray(g.stops)&&g.stops.length>1&&g.stops.every(s=>typeof s.p==='number'&&/^#[0-9A-F]{6}$/i.test(s.c))&&TO[g.space]&&['linear','ease','cardinal','bspline','constant'].includes(g.interp)&&(!g.tags||Array.isArray(g.tags));
function persist(){try{localStorage.setItem('gc-saved',JSON.stringify(mine))}catch{}}
async function save(asNew){st.name=$('nm').value.trim()||'Untitled '+(mine.length+1);st.tags=parseTags($('tags').value);const own=!asNew&&isMine();if(!own)st.id='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const prev=mine.find(g=>g.id===st.id),g={id:st.id,name:st.name,tags:st.tags,interp:st.interp,space:st.space,stops:sorted(st.stops).map(s=>({p:s.p,c:s.c})),src:prev?.src||srcName,t:Date.now()};
mine=[g,...mine.filter(x=>x.id!==g.id)];persist();commit();render();lib();say(own?'Updated '+g.name:'Saved '+g.name);if(col)try{await db.doc(col+'/'+g.id).set(g)}catch{say('Saved in this browser only')}}
$('save').onclick=()=>save(false);$('saven').onclick=()=>save(true);
document.querySelector('.lib').addEventListener('click',async e=>{const x=e.target.closest('[data-x]');if(x){const id=x.dataset.x;mine=mine.filter(g=>g.id!==id);persist();lib();render();say('Deleted');if(col)try{await db.doc(col+'/'+id).delete()}catch{}return}
const b=e.target.closest('.gr');if(!b)return;const g=mine.find(g=>g.id===b.dataset.id)||PRE.find(g=>g.id===b.dataset.id);if(!g)return;st=JSON.parse(JSON.stringify({name:g.name,tags:g.tags||[],interp:g.interp,space:g.space,stops:g.stops,id:mine.includes(g)?g.id:null,picks:[]}));if(!mine.includes(g))st.name=g.name;sel=0;commit();render();drawLine();say('Loaded '+g.name)});
(async()=>{try{if(!window.claude?.use)return;const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!d||!u)return;const uid=await u.id();if(!uid)return;db=d;col='data/users/'+uid;
db.collection(col).onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;const rows=s.docs.map(x=>x.data()).filter(valid);
const ids=new Set(rows.map(r=>r.id)),local=mine.filter(g=>!ids.has(g.id));if(!s.metadata?.fromCache)local.forEach(g=>db.doc(col+'/'+g.id).set(g).catch(()=>{}));mine=[...rows,...local].sort((a,b)=>(b.t||0)-(a.t||0));persist();lib();render()},()=>{})}catch{}})();
// ratings and ranking: stars and the favorite-first order are kept per gradient id, presets included
let stars={},rank=[],sortBy='new',ranking=false;
try{stars=JSON.parse(localStorage.getItem('gc-stars')||'{}')||{}}catch{}try{rank=JSON.parse(localStorage.getItem('gc-rank')||'[]')||[]}catch{}try{sortBy=localStorage.getItem('gc-sort')||'new'}catch{}
const keepRk=()=>{try{localStorage.setItem('gc-stars',JSON.stringify(stars));localStorage.setItem('gc-rank',JSON.stringify(rank));localStorage.setItem('gc-sort',sortBy)}catch{}};
function starRow(g,own){const n=stars[g.id]||0;return`<div class="stars${own?' own':''}" role="group" aria-label="Rating for ${esc(g.name)}: ${n?n+' of 5':'none'}">${[1,2,3,4,5].map(k=>`<button class="st${k<=n?' on':''}" data-star="${k}" data-sid="${esc(g.id)}" aria-label="${k===n?'Clear rating':'Rate '+k+' of 5'}" title="${k===n?'Click again to clear':k+' of 5'}">★</button>`).join('')}</div>`}
// the ranking holds your own gradients plus any preset you have starred
const pool=()=>[...mine,...PRE.filter(g=>stars[g.id])];
function ranked(list){const ix=new Map(rank.map((id,i)=>[id,i]));return[...list].sort((a,b)=>{const ia=ix.get(a.id)??Infinity,ib=ix.get(b.id)??Infinity;return ia!==ib?ia-ib:(stars[b.id]||0)-(stars[a.id]||0)||(b.t||0)-(a.t||0)})}
const order=list=>sortBy==='stars'?[...list].sort((a,b)=>(stars[b.id]||0)-(stars[a.id]||0)):sortBy==='rank'?ranked(list):list;
// put the visible (possibly filtered) items in their new order, keeping hidden items where they were
function applyOrder(ids){const full=ranked(pool()).map(g=>g.id),vis=new Set(ids),slots=full.map((id,i)=>vis.has(id)?i:-1).filter(i=>i>=0);slots.forEach((s,k)=>full[s]=ids[k]);rank=full;keepRk();lib()}
const visIds=()=>[...$('mine').querySelectorAll('.it')].map(x=>x.dataset.id);
const refocus=sel=>requestAnimationFrame(()=>document.querySelector(sel)?.focus());
$('sort').value=sortBy;$('sort').onchange=e=>{sortBy=e.target.value;keepRk();lib()};
$('rank').onclick=e=>{ranking=!ranking;e.currentTarget.setAttribute('aria-pressed',ranking);$('sort').disabled=ranking;lib()};
document.querySelector('.lib').addEventListener('click',e=>{const b=e.target.closest('[data-star]');if(b){const id=b.dataset.sid,k=+b.dataset.star;if(stars[id]===k)delete stars[id];else stars[id]=k;keepRk();lib();refocus(`[data-sid="${CSS.escape(id)}"][data-star="${k}"]`);say(stars[id]?'Rated '+k+' of 5':'Rating cleared');return}
const x=e.target.closest('[data-x]');if(x){delete stars[x.dataset.x];rank=rank.filter(i=>i!==x.dataset.x);keepRk()}});
const ml=$('mine');let rd=null;
ml.addEventListener('pointerdown',e=>{const h=e.target.closest('.hd');if(!h||e.button)return;e.preventDefault();const it=h.closest('.it');rd={it,start:visIds().join(),nums:[...ml.querySelectorAll('.no')].map(n=>n.textContent)};it.classList.add('lift');ml.setPointerCapture(e.pointerId)});
ml.addEventListener('pointermove',e=>{if(!rd)return;let before=null;for(const x of ml.querySelectorAll('.it')){if(x===rd.it)continue;const r=x.getBoundingClientRect();if(e.clientY<r.top+r.height/2){before=x;break}}
if(before!==rd.it.nextElementSibling&&before!==rd.it)ml.insertBefore(rd.it,before);[...ml.querySelectorAll('.it')].forEach((x,i)=>{const n=x.querySelector('.no');if(n)n.textContent=rd.nums[i]});
if(e.clientY<60)scrollBy(0,-12);else if(e.clientY>innerHeight-60)scrollBy(0,12)});
const rdEnd=()=>{if(!rd)return;const id=rd.it.dataset.id,ids=visIds(),ch=ids.join()!==rd.start;rd.it.classList.remove('lift');rd=null;if(ch){applyOrder(ids);say('Moved to number '+(ranked(pool()).findIndex(g=>g.id===id)+1))}else lib()};
ml.addEventListener('pointerup',rdEnd);ml.addEventListener('pointercancel',rdEnd);
ml.addEventListener('keydown',e=>{const h=e.target.closest('.hd');if(!h)return;const ids=visIds(),id=h.closest('.it').dataset.id,i=ids.indexOf(id);let j=i;
if(e.key==='ArrowUp')j=i-1;else if(e.key==='ArrowDown')j=i+1;else if(e.key==='Home')j=0;else if(e.key==='End')j=ids.length-1;else return;e.preventDefault();j=cl(j,0,ids.length-1);if(j===i)return;
ids.splice(i,1);ids.splice(j,0,id);applyOrder(ids);refocus(`.it[data-id="${CSS.escape(id)}"] .hd`)});
// boot
sample();
let draft=null;try{draft=JSON.parse(localStorage.getItem('gc-draft'))}catch{}
if(draft&&Array.isArray(draft.stops)&&draft.stops.length>1&&TO[draft.space]){st={...draft,tags:draft.tags||[],picks:[]};render();drawLine()}else extract();
commit();$('undo').disabled=true;$('redo').disabled=true;lib();
const ro=new ResizeObserver(()=>{drawRamp();drawLine();if(!cp.hidden)cpPlace()});ro.observe(ramp);ro.observe(pic);
}
