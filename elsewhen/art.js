/* Illustrated postcards and artifacts, drawn as SVG. No image files needed. */
window.Art = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let uid = 0;
const rng = str => { let s = [...str].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5); return (a = 0, b = 1) => { s = (s * 1664525 + 1013904223) >>> 0; return a + s / 4294967296 * (b - a); }; };
/* text that squeezes instead of overflowing */
const T = (x, y, s, size, max, attr = '') => `<text x="${x}" y="${y}" font-size="${size}" ${String(s).length * size * .56 > max ? `textLength="${max}" lengthAdjust="spacingAndGlyphs"` : ''} ${attr}>${E(s)}</text>`;
const each = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');

const SKIES = {imperial:['#2b2350','#c9606a','#f6b766'], analog:['#0f4a58','#5fa6a0','#f6dda4'], modernist:['#33142e','#b43c4a','#f7a266'], future:['#0b2c63','#3d8fd1','#c4f0ff'], ancient:['#1f4a52','#8aa876','#f7d488']};
const emblemStar = (x, y, r, f) => `<path fill="${f}" d="M${x} ${y-r}l${r*.22} ${r*.68}h${r*.73}l-${r*.59} ${r*.43} ${r*.23} ${r*.7}-${r*.59}-${r*.43}-${r*.59} ${r*.43} ${r*.23}-${r*.7}-${r*.59}-${r*.43}h${r*.73}z"/>`;

/* ---- landmarks, drawn around a ground line at y=0, centred on x=0 ---- */
const dome = (x, w, h, f) => `<path fill="${f}" d="M${x-w/2} ${-h}q0 ${-w*.62} ${w/2} ${-w*.7}q${w/2} ${w*.08} ${w/2} ${w*.7}z"/><rect fill="${f}" x="${x-w/2+3}" y="${-h}" width="${w-6}" height="${h}"/><path stroke="${f}" stroke-width="2" d="M${x} ${-h-w*.65}v-14"/>`;
const spire = (x, w, h, f) => `<path fill="${f}" d="M${x-w/2} 0v${-h}l${w/2} ${-h*.5} ${w/2} ${h*.5}v${h}z"/>`;
const minaret = (x, h, f) => `<g fill="${f}"><rect x="${x-4}" y="${-h}" width="8" height="${h}"/><rect x="${x-7}" y="${-h*.72}" width="14" height="4"/><path d="M${x-6} ${-h}q6 -20 12 0z"/></g>`;
const palm = (x, h, f) => `<g stroke="${f}" fill="none" stroke-width="3" stroke-linecap="round"><path d="M${x} 0q6 ${-h/2} 2 ${-h}"/><path d="M${x+2} ${-h}q-14 -10 -26 2M${x+2} ${-h}q14 -12 28 0M${x+2} ${-h}q-8 -18 -20 -14M${x+2} ${-h}q10 -18 22 -12"/></g>`;
const pagoda = (x, n, w, f) => `<g fill="${f}">${each(n, i => { const k = w * (1 - i * .16), y = -i * 22; return `<rect x="${x-k*.28}" y="${y-18}" width="${k*.56}" height="18"/><path d="M${x-k/2-6} ${y-14}q${k*.25} -3 ${k*.28} -12h${k*.44+12}q${k*.03} 9 ${k*.28} 12z"/>`; })}<rect x="${x-1.5}" y="${-n*22-18}" width="3" height="20"/></g>`;
const LM = {
 berlin: f => `<g fill="${f}"><rect x="-70" y="-62" width="140" height="10"/><path d="M-62 -62h124l-10 -12H-52z"/>${each(6, i => `<rect x="${-62+i*23}" y="-52" width="9" height="52"/>`)}<path d="M-8 -74l8 -20 8 20z"/></g>${dome(108, 58, 70, f)}`,
 brussels: f => `<g fill="${f}"><rect x="-90" y="-52" width="180" height="52"/><path d="M-90 -52l12 -18h156l12 18z"/>${each(8, i => `<path d="M${-86+i*23} -68l5 -16 5 16z"/>`)}</g>${spire(0, 26, 106, f)}`,
 damascus: f => `${dome(0, 92, 44, f)}${minaret(-82, 124, f)}${minaret(74, 104, f)}${dome(-128, 38, 28, f)}${dome(122, 46, 32, f)}`,
 kinshasa: f => `<g fill="${f}"><rect x="-40" y="-96" width="30" height="96"/><rect x="0" y="-70" width="44" height="70"/><rect x="54" y="-112" width="18" height="112"/></g>${palm(-90, 72, f)}${palm(-118, 50, f)}${palm(108, 64, f)}`,
 'new york': f => `<g fill="${f}">${[[-104,30,74],[-70,26,118],[-40,34,90],[14,28,140],[46,40,84],[92,24,106]].map(([x,w,h]) => `<rect x="${x}" y="${-h}" width="${w}" height="${h}"/><rect x="${x+w*.25}" y="${-h-10}" width="${w*.5}" height="10"/>`).join('')}<path d="M27 -150v-26h2v26z"/><path d="M-140 0l6 -40 5 -26 7 26 5 40z"/><path d="M-131 -66l-10 -24 4 -2 10 22z"/></g>`,
 tokyo: f => `${pagoda(-68, 4, 74, f)}<g stroke="${f}" stroke-width="5" fill="none"><path d="M40 0L66 -130 92 0M48 -40h36M56 -80h20M66 -130v-34"/></g>`,
 paris: f => `<path fill="${f}" d="M-52 0q30 -40 40 -90l8 -66h8l8 66q10 50 40 90h-22q-30 -44 -60 0z"/><path stroke="${f}" stroke-width="5" d="M-30 -42h60M-14 -92h28"/>${dome(100, 42, 30, f)}`,
 'san francisco': f => `<g stroke="#c4462f" stroke-width="3" fill="none"><path d="M-180 -30Q-130 -40 -80 -126Q0 -20 80 -126Q130 -40 180 -30"/>${each(15, i => { const x = -74 + i * 10.6, y = -126 + 100 * (1 - (x / 80) ** 2) * .53 + 2; return `<path stroke-width="1" d="M${x} ${y}V-28"/>`; })}<path stroke-width="9" d="M-80 0v-130M80 0v-130M-185 -26h370"/></g>`,
 bengaluru: f => `<g fill="${f}"><rect x="-56" y="-58" width="112" height="58"/><path d="M-62 -58h124l-14 -14H-48z"/></g>${dome(0, 44, 74, f)}${palm(-100, 78, f)}${palm(96, 66, f)}`,
 nairobi: f => `<g fill="${f}">${[[-92,48],[104,62]].map(([x,h]) => `<path d="M${x-2} 0l2 ${-h} 3 ${h}z"/><ellipse cx="${x}" cy="${-h}" rx="34" ry="8"/><ellipse cx="${x+8}" cy="${-h-8}" rx="20" ry="6"/>`).join('')}<rect x="-16" y="-92" width="32" height="92"/><ellipse cx="0" cy="-94" rx="30" ry="6"/></g><g stroke="${f}" fill="none" stroke-width="2"><path d="M48 0l12 -140 12 140M52 -40h16M55 -80h10"/><path d="M48 -140q12 -12 24 0M40 -148q20 -20 40 0"/></g>`,
 moscow: f => `<g fill="${f}">${[[0,90,46],[0,124,30],[0,152,16]].map(([x,h,w]) => `<rect x="${x-w/2}" y="${-h}" width="${w}" height="${h}"/>`).join('')}<rect x="-78" y="-64" width="156" height="64"/><rect x="-92" y="-84" width="24" height="84"/><rect x="68" y="-84" width="24" height="84"/><path d="M-2 -152h4v-22h-4z"/></g>${emblemStar(0,-180,11,'#ff5a4d')}`,
 kyiv: f => `<g fill="${f}"><rect x="-68" y="-52" width="136" height="52"/></g>${[[-46,34,66],[0,48,86],[46,34,66]].map(([x,w,h]) => dome(x,w,h,f) + `<path fill="#f3c74f" d="M${x-w/2+2} ${-h}q-4 ${-w*.5} ${w/2-2} ${-w*.75}q${w/2+2} ${w*.25} ${w/2-2} ${w*.75}z"/>`).join('')}`,
 baikonur: f => `<g stroke="${f}" stroke-width="3" fill="none"><path d="M-44 0v-140M-24 0v-140M-44 -20l20 -20-20 -20 20 -20-20 -20 20 -20-20 -20M-24 -100h18"/></g><g fill="#eef2f5"><path d="M0 -20v-108q10 -30 20 0v108z"/></g><path fill="#d2504a" d="M0 -44l-14 30h14zM20 -44l14 30H20z"/><path fill="#ffd27a" d="M3 -20q7 34 14 0z"/>${emblemStar(10,-104,6,'#d2504a')}`,
 vilnius: f => `${spire(-44, 26, 86, f)}${spire(8, 34, 104, f)}${dome(70, 40, 48, f)}<g fill="${f}"><rect x="-108" y="-38" width="56" height="38"/></g>`,
 beijing: f => `<g fill="${f}"><rect x="-108" y="-36" width="216" height="36"/></g><g transform="translate(0,-34)">${pagoda(0, 3, 130, f)}</g>`,
 nanjing: f => `${pagoda(0, 5, 78, f)}<g fill="${f}"><rect x="58" y="-92" width="12" height="92"/><rect x="78" y="-72" width="12" height="72"/><rect x="-120" y="-40" width="66" height="40"/></g><g fill="#fff" opacity=".35"><circle cx="70" cy="-108" r="11"/><circle cx="88" cy="-122" r="16"/></g>`,
 sendai: f => `<g fill="${f}">${[-130,-108,112].map(x => `<path d="M${x} -76l18 30h-9l15 30h-48l15 -30h-9z"/><rect x="${x-3}" y="-18" width="6" height="18"/>`).join('')}<path d="M-50 -14h80l-14 14h-54z"/><path d="M-14 -14v-46l30 40z"/><path d="M48 -10h46l-8 10H56z"/></g>`,
 fukushima: f => `<g fill="${f}"><rect x="34" y="-52" width="92" height="52"/><rect x="48" y="-70" width="30" height="20"/><rect x="104" y="-112" width="9" height="62"/></g><g stroke="#e8f2b0" stroke-width="2" opacity=".8">${each(5, i => `<path d="M-180 ${-4-i*8}h190"/>`)}</g><path fill="${f}" d="M-86 -40l26 -22 26 22v20h-52z"/>`,
 bruges: f => `<g fill="${f}">${[[-110,42,60],[-66,34,78],[-30,40,54],[50,38,70],[90,44,56]].map(([x,w,h]) => `<path d="M${x} 0v${-h}h${w*.16}v-9h${w*.16}v-9h${w*.18}v-9h${w*.0+2}h${w*.0}v0h${w*.16}v9h${w*.16}v9h${w*.18-2}v9V0z"/>`).join('')}<rect x="16" y="-128" width="28" height="128"/><rect x="12" y="-132" width="36" height="8"/><rect x="21" y="-154" width="18" height="24"/></g>`,
 cairo: f => `<g fill="#b88a4a"><path d="M-170 0l68 -84 68 84z"/><path d="M-74 0l48 -58 48 58z"/></g><path fill="#8a6232" d="M-102 -84l68 84h-48z"/>${dome(82, 60, 40, f)}${minaret(40, 118, f)}${minaret(130, 98, f)}`,
 timbuktu: f => `<g fill="${f}"><path d="M-116 0v-50h232V0z"/>${[[-96,30,88],[-14,40,126],[74,30,94]].map(([x,w,h]) => `<path d="M${x} 0l5 ${-h} ${w/2-5} -14 ${w/2-5} 14 5 ${h}z"/>`).join('')}</g><g stroke="${f}" stroke-width="2">${each(5, i => `<path d="M-100 ${-34-i*16}h10M-71 ${-34-i*16}h10M-18 ${-42-i*16}h10M22 ${-42-i*16}h10M70 ${-34-i*16}h10M99 ${-34-i*16}h10"/>`)}</g>`,
 cahokia: f => `<path fill="#5c7a3c" d="M-150 0l40 -36h34l24 -34h104l24 34h34l40 36z"/><path fill="${f}" d="M-30 -70v-24l30 -26 30 26v24z"/><g fill="${f}">${[-130,-100,96,128].map(x => `<path d="M${x-14} 0v-14q14 -20 28 0V0z"/>`).join('')}</g>`,
 calicut: f => `<g fill="${f}"><path d="M-70 -18h120l-22 18h-76z"/></g><path fill="#f3e3c0" d="M-46 -26q10 -80 84 -108q-26 60 -14 108z"/><path stroke="${f}" stroke-width="3" d="M24 -18v-118"/>${palm(-120, 84, f)}${palm(104, 74, f)}${palm(132, 52, f)}`
};
Object.assign(LM, {vienna: LM.bengaluru, istanbul: LM.damascus, london: LM.brussels, delhi: LM.damascus, mumbai: LM.bengaluru, washington: LM.bengaluru, warsaw: LM.vilnius, tbilisi: LM.vilnius, minsk: LM.moscow, tashkent: LM.cairo, samarkand: LM.damascus, osaka: LM.tokyo, kyoto: LM.tokyo, seoul: LM.beijing, taipei: LM.nanjing, almaty: LM.nairobi, venice: LM.cairo, rikuzentakata: LM.sendai, ishinomaki: LM.sendai, honolulu: LM.calicut});
LM.venice = f => `${spire(-20, 22, 128, f)}${dome(52, 56, 46, f)}${dome(100, 32, 34, f)}<g fill="${f}"><rect x="-130" y="-44" width="90" height="44"/></g>`;
const WET = ['venice','istanbul','london','honolulu','ishinomaki','kinshasa','san francisco','sendai','calicut','bruges','new york','nanjing'];

function vehicle(style, f) {
  return {
    imperial: `<g fill="#e9e0cc"><ellipse cx="318" cy="56" rx="48" ry="14"/><path d="M356 56l20 -14v28z"/><rect x="302" y="70" width="26" height="8" rx="4"/></g><path stroke="#9b8f79" d="M274 56h92M318 42v28" fill="none"/>`,
    analog: `<g fill="#f4e9c8" stroke="${f}"><path d="M298 44l44 12-40 8 8 -9z"/><path fill="none" stroke="#f4e9c8" stroke-dasharray="3 5" d="M240 70q30 -4 58 -22"/></g>`,
    modernist: `<g transform="translate(326,62) rotate(38)"><path fill="#f2ece4" d="M-5 18v-34q5 -16 10 0v34z"/><path fill="#d2504a" d="M-5 6l-7 14h7zM5 6l7 14H5z"/><path fill="#ffd27a" d="M-3 18q3 22 6 0z"/></g>`,
    future: `<g fill="#f4fbff"><path d="M268 62q4 -10 22 -10h68v14h-84q-8 0 -6 -4z"/></g><path stroke="#2a6fa8" stroke-width="4" stroke-dasharray="9 5" d="M288 58h66"/><path stroke="#f4fbff" stroke-width="2" d="M210 68h190"/>`,
    ancient: `<g fill="${f}">${[[300,48],[322,40],[338,56]].map(([x,y]) => `<path d="M${x-9} ${y}q5 -6 9 1q4 -7 9 -1q-6 -1 -9 5q-3 -6 -9 -5z"/>`).join('')}</g>`
  }[style] || '';
}

function postcard(w, city, opt = {}) {
  const id = 'pc' + uid++, r = rng(w.id + city), sky = SKIES[w.style] || SKIES.future, key = String(city).toLowerCase();
  const lm = Object.hasOwn(LM, key) ? LM[key] : null, ink = '#181427', wet = WET.includes(key) || (!lm && r() < .4);
  const skyline = (ground, fill, k) => { let o = '', x = -10; while (x < 400) { const bw = r(16, 38), h = r(16, 62) * k, t = r(); o += `<rect x="${x}" y="${ground-h}" width="${bw}" height="${h+40}"/>`; if (t < .25) o += `<path d="M${x} ${ground-h}l${bw/2} ${-bw*.5} ${bw/2} ${bw*.5}z"/>`; else if (t < .4) o += `<path d="M${x} ${ground-h}q${bw/2} ${-bw*.7} ${bw} 0z"/>`; x += bw + r(0, 6); } return `<g fill="${fill}">${o}</g>`; };
  let generic = '';
  if (!lm) for (let x = -130, i = 0; i < 6; i++, x += r(40, 52)) { const t = r(); generic += t < .35 ? dome(x, r(30, 50), r(30, 70), ink) : t < .6 ? spire(x, r(18, 28), r(50, 90), ink) : `<rect fill="${ink}" x="${x-14}" y="-${90+i%3*20}" width="28" height="${90+i%3*20}"/>`; }
  const sun = [r(60, 130), r(62, 100)];
  return `<svg class="postcard" ${opt.scene ? 'preserveAspectRatio="xMidYMid slice"' : ''} viewBox="${opt.scene ? '10 10 380 240' : '0 0 400 260'}" role="img" aria-label="Postcard from ${E(city)}">
  <defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient><clipPath id="${id}c"><rect x="10" y="10" width="380" height="240" rx="4"/></clipPath></defs>
  <rect width="400" height="260" rx="8" fill="#f3ecd9"/><g clip-path="url(#${id}c)"><rect width="400" height="260" fill="url(#${id}s)"/>
  <g fill="#fff4d4" opacity=".09">${each(12, i => { const a = i * Math.PI / 6; return `<path d="M${sun[0]} ${sun[1]}L${sun[0]+420*Math.cos(a)} ${sun[1]+420*Math.sin(a)} ${sun[0]+420*Math.cos(a+.22)} ${sun[1]+420*Math.sin(a+.22)}z"/>`; })}</g>
  <circle cx="${sun[0]}" cy="${sun[1]}" r="26" fill="#fff1c9"/>
  <g fill="#fff" opacity=".18">${each(4, () => `<ellipse cx="${r(0,400)}" cy="${r(30,100)}" rx="${r(30,64)}" ry="${r(4,9)}"/>`)}</g>
  <path d="M0 190Q${r(60,130)} ${r(112,150)} 220 176T400 ${r(140,170)}V260H0z" fill="${sky[0]}" opacity=".38"/>
  ${key === 'tokyo' ? '<path fill="#6d6a9a" d="M190 200L284 88q8 -6 16 0L394 200z"/><path fill="#fff" d="M262 114l22 -26q8 -6 16 0l22 26-14 -6-8 10-9 -10-9 10-8 -9z"/>' : ''}
  ${vehicle(w.style, ink)}${skyline(206, sky[0], .9)}<g opacity=".7">${skyline(214, '#2c2244', .55)}</g>
  <g transform="translate(200,${wet ? 216 : 228})">${lm ? lm(ink) : generic}</g>
  ${wet ? `<rect y="216" width="400" height="44" fill="${sky[0]}"/>${each(24, () => `<rect x="${r(0,380)}" y="${r(220,248)}" width="${r(12,44)}" height="2" fill="${sky[2]}" opacity="${r(.2,.65)}"/>`)}` : `<rect y="228" width="400" height="32" fill="${opt.scene ? '#4a3b5e' : '#100d1c'}"/>${each(14, i => `<circle cx="${14+i*29}" cy="238" r="2" fill="#ffd98a"/>`)}`}
  ${opt.overlay || ''}</g>
  ${opt.scene ? '</svg>' : `<g fill="#fff" font-family="Georgia,serif"><text x="22" y="32" font-size="13" font-style="italic">Greetings from</text>${T(22, 58, city, 27, 240, 'font-weight="700" stroke="#00000055" stroke-width="3" paint-order="stroke"')}</g>
  <g transform="translate(330,18) rotate(4)"><rect width="46" height="56" fill="#f3ecd9" stroke="#f3ecd9" stroke-width="5" stroke-dasharray="1 5" stroke-linecap="round"/><rect x="4" y="4" width="38" height="48" fill="${E(w.accent)}"/>${emblemStar(23, 24, 11, '#fff')}${T(8, 47, w.currency || 'Post', 9, 30, 'fill="#fff"')}</g>
  <g fill="none" stroke="#fff" opacity=".65"><circle cx="318" cy="62" r="23"/><path d="M262 54q10 -6 20 0t20 0M262 64q10 -6 20 0t20 0"/></g><text x="306" y="66" font-size="11" fill="#fff">2026</text></svg>`}`;
}

/* ---- artifacts, all on a 300 x 200 plate ---- */
const emblem = (w, x, y, c) => {
  const ring = `<circle cx="${x}" cy="${y}" r="27" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${c}" stroke-dasharray="2 3"/>`;
  const inner = {imperial: `<path fill="${c}" d="M${x} ${y-14}l4 9 14 -5-5 12 7 2-12 5 3 7-11 -4-11 4 3 -7-12 -5 7 -2-5 -12 14 5z"/>`, modernist: emblemStar(x, y, 15, c),
    analog: `<g fill="none" stroke="${c}" stroke-width="2"><circle cx="${x}" cy="${y}" r="13"/><ellipse cx="${x}" cy="${y}" rx="5" ry="13"/><path d="M${x-13} ${y}h26"/></g>`,
    future: `<path fill="none" stroke="${c}" stroke-width="3" d="M${x-15} ${y+6}q8 -16 15 -6t15 -8M${x-15} ${y+13}q8 -8 15 -3t15 -5"/>`,
    ancient: `<path fill="${c}" d="M${x} ${y-15}l5 10 10 5-10 5-5 10-5 -10-10 -5 10 -5z"/>`}[w.style] || emblemStar(x, y, 15, c);
  return ring + inner;
};
const guilloche = (cx, cy, c) => `<g fill="none" stroke="${c}" stroke-width=".6" opacity=".55">${each(18, i => `<ellipse cx="${cx}" cy="${cy}" rx="48" ry="16" transform="rotate(${i*10} ${cx} ${cy})"/>`)}</g>`;
const serif = 'font-family="Georgia,serif"';

function artifact(w, a) {
  const [kind, title, l1, l2] = a, id = 'ar' + uid++, r = rng(w.id + title), acc = E(w.accent);
  const open = d => `<svg viewBox="0 0 300 200" role="img" aria-label="${E(title)}">${d}</svg>`;
  if (kind === 'passport') {
    const cover = {imperial:'#4a3030', modernist:'#8c1f27', analog:'#1e4d52', future:'#8d2233', ancient:'#5b3a1e'}[w.style] || '#5a2a44', gold = '#ecd28c';
    return open(`<rect x="68" y="6" width="172" height="190" rx="12" fill="#0005"/><rect x="62" y="2" width="172" height="190" rx="12" fill="${cover}"/><rect x="62" y="2" width="16" height="190" rx="6" fill="#0004"/><rect x="88" y="12" width="136" height="170" rx="6" fill="none" stroke="${gold}" opacity=".6"/>
    <g fill="${gold}" text-anchor="middle" ${serif}>${T(156, 38, title, 15, 124, 'font-weight="700"')}${emblem(w, 156, 82, gold)}${T(156, 130, l1, 13, 122)}${T(156, 152, l2, 11, 122, 'opacity=".85"')}<rect x="141" y="164" width="30" height="12" rx="2" fill="none" stroke="${gold}"/><circle cx="156" cy="170" r="3"/></g>`);
  }
  if (kind === 'note') return open(`<rect x="6" y="30" width="294" height="150" rx="6" fill="#0005"/><rect x="2" y="24" width="294" height="150" rx="6" fill="#dfe8cc"/><rect x="10" y="32" width="278" height="134" fill="none" stroke="#3c6150" stroke-width="3"/><rect x="15" y="37" width="268" height="124" fill="none" stroke="#3c6150" stroke-dasharray="1 2"/>
    ${guilloche(222, 100, '#2f6a52')}${guilloche(70, 128, acc)}<circle cx="222" cy="100" r="34" fill="#f1efdc" stroke="#3c6150" stroke-width="2"/>${emblem(w, 222, 100, '#2f5a46')}
    <g fill="#23402f" ${serif}>${T(24, 60, title, 17, 160, 'font-weight="700"')}${T(24, 80, l1, 11, 150)}${T(24, 122, l2, 22, 152, 'font-weight="700" font-style="italic"')}<text x="24" y="152" font-size="10">${'AEKM'[r(0,4)|0]}${r(100000,999999)|0}</text><text x="240" y="54" font-size="14" font-weight="700">2026</text></g>`);
  if (kind === 'ticket') { let bars = '', x = 232; while (x < 280) { const bw = r(1, 4); bars += `<rect x="${x}" y="120" width="${bw}" height="38"/>`; x += bw + r(1, 3); }
    return open(`<path id="${id}" fill="#f4dfae" d="M4 38h214a10 10 0 0 0 20 0h58v46a14 14 0 0 0 0 28v52h-58a10 10 0 0 0-20 0H4v-52a14 14 0 0 0 0-28z"/><rect x="4" y="46" width="214" height="22" fill="${acc}"/><path stroke="#8a6b33" stroke-dasharray="4 5" d="M228 52v102"/>
    <g fill="#3a2a10">${T(22, 62, title.length ? 'Admit one' : '', 12, 100, 'font-weight="700"')}${T(22, 96, title, 22, 188, `font-weight="700" ${serif}`)}${T(22, 120, l1, 13, 188)}${T(22, 140, l2, 13, 188)}<text x="238" y="74" font-size="11">No.</text><text x="238" y="94" font-size="17" font-weight="700">${r(1000,9999)|0}</text>${bars}</g>`); }
  if (kind === 'poster') return open(`<rect x="58" y="4" width="190" height="196" fill="#0005"/><rect x="54" y="0" width="190" height="196" fill="#f2ead8"/><clipPath id="${id}"><rect x="62" y="8" width="174" height="128"/></clipPath>
    <g clip-path="url(#${id})"><rect x="62" y="8" width="174" height="128" fill="${acc}"/><g fill="#fff" opacity=".28">${each(9, i => { const t = Math.PI + i * Math.PI / 8; return `<path d="M149 140L${149+200*Math.cos(t-.1)} ${140+200*Math.sin(t-.1)} ${149+200*Math.cos(t+.1)} ${140+200*Math.sin(t+.1)}z"/>`; })}</g><circle cx="149" cy="88" r="34" fill="#f2ead8"/>${emblem(w, 149, 88, '#1b1630')}<path fill="#1b1630" d="M62 136v-18h18v-12h14v18h14v-9h12v12h58v-20h16v10h14v-14h14v20h14v13z"/></g>
    <g fill="#1b1630" text-anchor="middle">${T(149, 158, title, 17, 172, 'font-weight="800"')}${T(149, 175, l1, 11, 168)}${T(149, 189, l2, 11, 168)}</g>`);
  const body = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e4e9ee"/><stop offset="1" stop-color="#6d7b8b"/></linearGradient>`;
  const screen = (x, y, wd, h, fill, ink) => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="6" fill="${fill}"/><g fill="${ink}" font-family="monospace" text-anchor="middle">${T(x+wd/2, y+h*.36, title, 13, wd-14, 'font-weight="700"')}${T(x+wd/2, y+h*.62, l1, 10, wd-14)}${T(x+wd/2, y+h*.84, l2, 10, wd-14)}</g>`;
  if (/wrist|pager|watch/i.test(title)) return open(`${body}<rect x="112" y="0" width="76" height="200" rx="16" fill="#2b2f3a"/><rect x="42" y="42" width="216" height="116" rx="30" fill="url(#${id})"/>${screen(62, 60, 176, 80, '#b9d49a', '#1f3310')}<circle cx="264" cy="100" r="9" fill="#55606d"/>`);
  if (/videophone|cabinet|fern/i.test(title)) return open(`${body}<rect x="40" y="10" width="220" height="184" rx="14" fill="#5a3b24"/><rect x="50" y="20" width="200" height="164" rx="10" fill="#7a5333"/>${screen(72, 32, 156, 92, '#10261f', '#9ff0c6')}<circle cx="112" cy="152" r="24" fill="url(#${id})"/>${each(8, i => `<circle cx="${112+15*Math.cos(i*.7)}" cy="${152+15*Math.sin(i*.7)}" r="3" fill="#3a2718"/>`)}<g stroke="#3a2718" stroke-width="4">${each(6, i => `<path d="M${164+i*13} 134v36"/>`)}</g>`);
  if (/radio|alert/i.test(title)) return open(`${body}<path stroke="#8795a3" stroke-width="4" d="M228 46L272 4"/><rect x="24" y="42" width="252" height="146" rx="18" fill="url(#${id})"/><g fill="#3b4654">${each(49, i => `<circle cx="${50+(i%7)*13}" cy="${74+(i/7|0)*13}" r="3.6"/>`)}</g>${screen(150, 62, 110, 72, '#f1d9a0', '#3a2a10')}<circle cx="178" cy="162" r="13" fill="#c4462f"/><circle cx="228" cy="162" r="13" fill="#2b2f3a"/>`);
  return open(`${body}<rect x="88" y="2" width="124" height="196" rx="20" fill="url(#${id})"/>${screen(98, 20, 104, 142, '#16283a', '#bfe6ff')}<circle cx="150" cy="180" r="9" fill="#2b2f3a"/>`);
}
return {postcard, artifact};
})();
