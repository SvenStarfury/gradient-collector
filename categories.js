// Color categories: sorts a gradient into buckets (warm, cool, monochrome, vibrant, pastel, dark)
// from the colors it is made of. Plain JavaScript, no dependencies. Exposes window.GCcat.
(()=>{
const LIST=[
  {id:'warm',label:'Warm',hint:'Reds, oranges and yellows lead'},
  {id:'cool',label:'Cool',hint:'Blues, greens and violets lead'},
  {id:'split',label:'Warm + cool',hint:'Warm and cool colors in real contrast'},
  {id:'monochrome',label:'Monochrome',hint:'One hue, or almost no color'},
  {id:'vibrant',label:'Vibrant',hint:'Strong, saturated color'},
  {id:'pastel',label:'Pastel',hint:'Light, soft color'},
  {id:'dark',label:'Dark',hint:'Mostly deep tones'}];
const IDS=LIST.map(c=>c.id);
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
// hex to OKLCH: [lightness 0..1, chroma ~0..0.32, hue in radians]
function lch(hex){let s=String(hex).replace('#','');if(s.length===3)s=[...s].map(c=>c+c).join('');const n=parseInt(s,16),[r,g,b]=[n>>16,n>>8&255,n&255].map(v=>lin(v/255));
const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),q=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
const L=.2104542553*l+.793617785*m-.0040720468*q,A=1.9779984951*l-2.428592205*m+.4505937099*q,B=.0259040371*l+.7827717662*m-.808675766*q;return[L,Math.hypot(A,B),Math.atan2(B,A)]}
// Measures a list of hex colors (ideally evenly sampled along the gradient).
function measure(hexes){const P=hexes.map(lch),n=P.length||1,warmAxis=50*Math.PI/180;
let sL=0,sC=0,maxC=0,minL=1,sx=0,sy=0,sw=0,warm=0,strong=0,wC=0,cC=0;
for(const[L,C,h]of P){sL+=L;sC+=C;maxC=Math.max(maxC,C);minL=Math.min(minL,L);if(C>.13)strong++;if(C<=.025)continue;sx+=C*Math.cos(h);sy+=C*Math.sin(h);sw+=C;const k=Math.cos(h-warmAxis);warm+=C*k;if(k>.2)wC+=C;else if(k<-.2)cC+=C}
return{meanL:sL/n,minL,meanC:sC/n,maxC,strong:strong/n,warmth:sw?warm/sw:0,warmShare:sw?wC/sw:0,coolShare:sw?cC/sw:0,unity:sw?Math.hypot(sx,sy)/sw:1}}
function auto(hexes){const m=measure(hexes),o=[];
// temperature: one of warm, cool, or warm + cool when both sides carry real color
if(m.maxC>.04){if(m.warmShare>=.33&&m.coolShare>=.33)o.push('split');else if(m.warmth>.15)o.push('warm');else if(m.warmth<-.15)o.push('cool')}
if(m.maxC<.04||m.unity>.93)o.push('monochrome');
if(m.maxC>=.18||m.strong>=.25)o.push('vibrant');
if(m.meanL>.8&&m.minL>.6&&m.maxC>.03&&m.maxC<.17)o.push('pastel');
if(m.meanL<.38)o.push('dark');
return o}
const clean=a=>Array.isArray(a)?IDS.filter(id=>a.includes(id)):null;
window.GCcat={LIST,IDS,auto,measure,clean,label:id=>(LIST.find(c=>c.id===id)||{label:id}).label};
})();
