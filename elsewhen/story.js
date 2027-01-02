/* Interactive story: guided zoom, choose a country, open its sectors, then think it over. Mobile first. */
window.Story = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* if the browser refuses to store, keep playing from memory and say so */
const mem = new Map();
const get = (k, d) => { try { return JSON.parse(mem.has(k) ? mem.get(k) : localStorage.getItem('elsewhen.' + k)) ?? d; } catch { return d; } };
const set = (k, v) => {
  try { localStorage.setItem('elsewhen.' + k, JSON.stringify(v)); mem.delete(k); }
  catch {
    mem.set(k, JSON.stringify(v));
    const page = document.querySelector('#story .sin');
    if (page && !page.querySelector('.snostore')) page.insertAdjacentHTML('afterbegin', '<p class="gwarn snostore">Progress will last only in this tab.</p>');
  }
};
const ICON = {Politics:'M4 20h16M6 20V9m4 11V9m4 11V9m4 11V9M3 9l9-5 9 5z', Borders:'M5 3v18M5 4h12l-2 4 2 4H5', Economy:'M4 19V5m0 14h16M8 16v-5m4 5V8m4 8v-3', Religion:'M12 3v18M7 8h10', Cities:'M3 21h18M5 21V9l6-4v16m0-10h8v10', Technology:'M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3M6 6h12v12H6z', Rights:'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z', 'Daily life':'M12 12a4 4 0 100-8 4 4 0 000 8zm-8 9a8 8 0 0116 0'};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k] || ICON.Politics}"/></svg>`;
const miller = lat => StoryMap.miller(lat);
const main = () => world?.id === 'ww1';
const S = () => main() ? window.STORY : window.STORIES[world.id];
const key = k => main() ? k : k + '.' + world.id;

let ours = false, moving = false, root, world, hooks, cv, g, cam, anim = 0, raf = 0, mode = 'their', selected = null, dots = [], step = 0, visited;
const media = n => `media/${world.id}/${n}.jpg`;
const img = (n, alt, cls = '') => `<img class="${cls}" src="${media(n)}" alt="${E(alt)}" decoding="async" onerror="this.classList.add('missing');this.removeAttribute('src');this.alt=''">`;
const preload = names => names.forEach(n => { const i = new Image(); i.src = media(n); });

/* ---------- the map ---------- */
function faithOf(name, theirs) {
  const F = S().faiths;
  if (theirs && F.theirs[name]) return F.theirs[name];
  const has = list => list.split(',').includes(name);
  return has(F.islam) ? 'Islam' : has(F.hindu) ? 'Hinduism' : has(F.buddhist) ? 'Buddhism' : has(F.jewish) ? 'Judaism' : has(F.secular) ? 'No religion or folk' : 'Christianity';
}
function draw() {
  raf = 0;
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2);
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
  const faiths = mode.startsWith('faith');
  StoryMap.draw(g, cam, w, h, dpr, {
    polities: mode === 'their' && !ours || mode === 'faith-their' ? world.polities : [],
    selected, moving, avoid: dots.map(d => [d.lat, d.lon]), names: root.dataset.view === 'choose' || faiths ? dots : [],
    mark: mode === 'faith-their' ? n => faithOf(n, true) !== faithOf(n, false) : null, faith: faiths ? n => S().faiths.colours[faithOf(n, mode === 'faith-their')] : null
  });
  const vy = StoryMap.clampY(cam, h);
  for (const d of dots) d.el.style.transform = `translate(${(d.lon - cam.x) * cam.k + w / 2}px,${(-miller(d.lat) - vy) * cam.k + h / 2}px)`;
  const sw = root.querySelector('.scompare'); sw.hidden = mode !== 'their';
  sw.textContent = ours ? 'Showing our borders' : 'Show our borders'; sw.setAttribute('aria-pressed', ours);
}
const redraw = () => { raf ||= requestAnimationFrame(draw); };
/* zoom is "how many times the whole world's width" so it looks the same on any screen */
const scaleFor = zoom => Math.max(cv.clientWidth, cv.clientHeight * 1.2) / 360 * zoom;
function fly(lat, lon, zoom, ms = 1200) {
  const from = {...cam}, to = {x: lon, y: -miller(lat), k: scaleFor(zoom)}, t0 = performance.now();
  cancelAnimationFrame(anim);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 1;
  const tick = now => {
    const t = Math.min(1, (now - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    cam = {x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: from.k * (to.k / from.k) ** e};
    moving = t < 1; draw(); if (t < 1) anim = requestAnimationFrame(tick);
  };
  anim = requestAnimationFrame(tick);
}
function setDots(list) {
  const layer = root.querySelector('.sdots');
  layer.innerHTML = list.map((d, i) => `<button data-s="${d.act}" data-v="${E(d.v)}" class="${d.done ? 'done' : ''}" aria-label="${E(d.label)}"><span>${E(d.label)}</span></button>`).join('');
  dots = list.map((d, i) => ({lat: d.lat, lon: d.lon, label: d.label, el: layer.children[i]}));
  redraw();
}

/* ---------- screens ---------- */
let trail = null, hidden = [];
function remember(a, v) {
  if (trail === `${a}|${v}`) return;
  trail = `${a}|${v}`;
  history.pushState({elsewhen: [a, v]}, '');
}
function go(a, v) {
  const n = String(v ?? '').split('.').map(x => isNaN(x) ? x : +x);
  if (a === 'opening') return opening(n[0] || 0);
  if (a === 'choose') return choose();
  if (a === 'country') return country(n[0]);
  if (a === 'sector') return sector(n[0], n[1]);
  if (a === 'quiz') return quiz(n[0], n[1] || 0, n[2] || 0);
  if (a === 'faith') return faith(n[0]);
  if (a === 'cast') return cast();
  if (a === 'ending') return ending();
}
addEventListener('popstate', e => {
  /* skip entries left behind after the story was closed */
  if (!root) { if (e.state?.elsewhen) history.back(); return; }
  const step = e.state?.elsewhen;
  trail = step ? `${step[0]}|${step[1]}` : null;
  if (step) return go(step[0], step[1]);
  close(); hooks.worlds();
});
const seeCountry = i => { visited[S().countries[i].id] = true; set(key('visited'), visited); };
const note_ = (k, id, v) => { const m = get(key(k), {}); m[id] = v; set(key(k), m); };
/* ---------- one life: a person, their papers and what each choice does to them ---------- */
const J = () => main() ? window.JOURNEY : window.JOURNEYS?.[world.id];
const life = () => {
  if (!J()) return null;
  const l = get(key('journey'), null);
  return l && J().people.some(p => p.id === l.id) && Array.isArray(l.m) && l.m.length === 4 && l.m.every(Number.isFinite) && l.choices && typeof l.choices === 'object' ? l : null;
};
const route = l => J().routes[l.id];
const Q = (j, l) => j.by?.[l.id] || j.choice;
const nextStop = l => l.over ? null : route(l).find(id => l.choices[id] === undefined) ?? null;
const indexOf = id => S().countries.findIndex(c => c.id === id);
/* which answer is shown first differs from person to person and place to place */
const order = (l, id) => ((l.id.length * 7 + id.length + id.charCodeAt(0)) % 2 ? [1, 0] : [0, 1]);
const who = l => J().people.findIndex(p => p.id === l.id);
const clamp = v => Math.max(0, Math.min(10, v));
const made = l => Object.keys(l.choices).length;
function meters(l, before) {
  return `<div class="meters">${J().meters.map((m, i) => `<div><small>${m}</small><span><i style="width:${l.m[i] * 10}%"></i></span><b class="${before && l.m[i] !== before[i] ? (l.m[i] > before[i] ? 'up' : 'down') : ''}">${l.m[i]}</b></div>`).join('')}</div>`;
}
function passportCard(l) {
  const p = J().people[who(l)];
  return `<div class="passport">${img(p.picture, p.name, 'face')}<div><small>${E(p.papers)} · ${E(p.home)}</small><b>${E(p.name)}</b>${meters(l)}</div></div>`;
}
function cast() {
  selected = null; mode = 'their'; setDots([]); fly(30, 25, 2.4);
  page(`<p class="syear">Before you go</p><h2>Who will you be?</h2><p class="smut">The same world, three sets of papers. Borders treat each of you differently.</p>
  ${J().people.map((p, i) => `<button class="person" data-s="become" data-v="${i}">${img(p.picture, p.name)}<span><small>${E(p.papers)} · ${E(p.home)}</small><b>${E(p.name)}</b><em>${E(p.bio)}</em></span></button>`).join('')}
  <button class="slink" data-s="choose">Just look around</button>`, 'quiz');
}
function become(i) {
  const p = J().people[i];
  set(key('journey'), {id: p.id, m: [...p.start], choices: {}});
  choose();
}
/* what happens to this person in this country */
function chapterCard(i) {
  if (!J()) return '';
  const l = life(), c = S().countries[i], j = l && J().countries[c.id];
  if (!j) return l ? '' : '<button class="slink" data-s="cast">Travel as someone who lives here</button>';
  const k = l.choices[c.id], q = Q(j, l);
  if ((l.over || l.done) && k === undefined) return '<section class="mine"><p class="slead">Your journey has ended.</p><button class="swide" data-s="ending">See your life</button></section>';
  const echo = J().echoes.find(e => e[0] !== c.id && l.choices[e[0]] === e[1]);
  const poor = n => l.m[0] + q[1][n][1][0] < 0 && l.m[0] + q[1][1 - n][1][0] >= 0;
  return `<section class="mine"><p class="syear">At the border${route(l).includes(c.id) ? ` · stop ${route(l).indexOf(c.id) + 1} of ${route(l).length}` : ''}</p>
  <p>${l.m[2] <= 3 ? '<b>Your name is on a list. They hold you for a day.</b> ' : ''}${E(j.arrive[who(l)])}${echo ? ' ' + E(echo[2]) : ''}</p>
  <h3>Your choice</h3><p class="slead">${E(q[0])}</p>
  ${k === undefined ? order(l, c.id).map(n => `<button class="sopt" data-s="decide" data-v="${i}.${n}" ${poor(n) ? 'disabled' : ''}>${E(q[1][n][0])}${poor(n) ? ' (you cannot afford this)' : ''}</button>`).join('')
    : `<p class="chose">You chose: <b>${E(q[1][k][0])}</b></p><p>${E(q[1][k][2])}</p>${onward(l)}`}
  <div class="mm">${meters(l)}</div></section>`;
}
function onward(l) {
  const id = nextStop(l);
  return id ? `<button class="primary swide" data-s="country" data-v="${indexOf(id)}">Next border: ${E(S().countries[indexOf(id)].name)}</button>` : '<button class="primary swide" data-s="ending">See your life</button>';
}
function decide(i, n) {
  const l = life(), c = S().countries[i];
  if (!l || l.over || l.done || l.choices[c.id] !== undefined) return;
  const before = [...l.m], q = Q(J().countries[c.id], l), o = q[1][n];
  l.m = l.m.map((v, k) => clamp(v + o[1][k])); l.choices[c.id] = n; (l.order ||= []).push(c.id);
  if (l.m[2] === 0) l.over = 'taken';
  set(key('journey'), l); seeCountry(i);
  navigator.vibrate?.(l.over ? [80, 60, 80] : 25);
  const el = root.querySelector('.mine');
  el.querySelectorAll('.sopt').forEach(b => b.remove());
  el.querySelector('.mm').innerHTML = meters(l, before);
  el.querySelector('.slead').insertAdjacentHTML('afterend', `<p class="chose">You chose: <b>${E(o[0])}</b></p><p class="after">${E(o[2])}</p>
    <div class="stamp">STAMPED · ${made(l)}</div>${l.over ? '<p class="gwarn">Your papers are taken at the next border. The journey ends here.</p>' : ''}${onward(l)}`);
}
/* the life you ended up with, judged by how far it moved from where it began */
function verdict(l) {
  const d = l.m.map((v, k) => v - J().people[who(l)].start[k]);
  if (l.over) return 'Your papers were taken at a border. Others will have to finish the journey.';
  if (l.m[2] <= 1) return 'They know your name at every border now. You would not take any of it back, on most days.';
  if (d[3] >= 3 && d[0] <= -3) return 'You kept your word and spent nearly everything doing it.';
  if (d[0] >= 3 && d[3] < 0) return 'You went home richer. There are two or three faces you try not to remember.';
  if (d[1] >= 4) return 'Something is possible at home that was not possible before. Other people will pay for part of it.';
  if (d[2] >= 2) return 'You got home safe. Nothing there had changed, and you had been careful that it would not.';
  return 'You gave a little and took a little, and came home someone your old friends still recognise.';
}
function ending() {
  const l = life(); if (!l) return choose();
  if (!l.done && (l.over || nextStop(l) === null)) { l.done = true; set(key('journey'), l); }
  const p = J().people[who(l)];
  selected = null; mode = 'their'; setDots([]); fly(30, 25, 2.4);
  const lived = (l.order || Object.keys(l.choices)).map(id => S().countries.find(c => c.id === id)).filter(Boolean);
  const lines = lived.map(c => `<li><b>${E(c.name)}</b> ${E(Q(J().countries[c.id], l)[1][l.choices[c.id]][0])}</li>`).join('');
  page(`<div class="endcard">${img(p.picture, p.name, 'shero')}<small>${E(p.papers)} · ${E(p.home)} · 2026</small><h1>${E(p.name)}</h1><p class="slead">${E(verdict(l))}</p>${meters(l)}</div>
  <button class="primary swide" data-s="share">Save or share this life</button>
  <h3>What you did, in order</h3><ol class="did">${lines}</ol>
  ${moment(l, lived)}
  ${get(key('past'), []).length ? `<h3>Earlier lives</h3><ul class="did">${get(key('past'), []).map(x => `<li><b>${E(x.name)}</b> ${E(x.line)}</li>`).join('')}</ul>` : ''}
  <h3>Lives you have not lived</h3>${J().people.filter(x => x.id !== l.id).map(x => `<div class="person">${img(x.picture, x.name)}<span><small>${E(x.papers)}</small><b>${E(x.name)}</b><em>${E(x.bio)}</em></span></div>`).join('')}
  <button class="swide" data-s="again">Live another life</button><button class="swide" data-s="choose">Back to the map</button>`, 'quiz');
}
/* the decision that moved this life the most, and what it did to someone */
function moment(l, lived) {
  const weigh = c => Q(J().countries[c.id], l)[1][l.choices[c.id]][1].reduce((a, v) => a + Math.abs(v), 0);
  const c = [...lived].sort((a, b) => weigh(b) - weigh(a))[0];
  if (!c) return '';
  const o = Q(J().countries[c.id], l)[1][l.choices[c.id]];
  return `<h3>The moment that marked you</h3><p class="slead">In ${E(c.name)} you chose: ${E(o[0])}. ${E(o[2])}</p>`;
}
/* draws the card as a picture the player can keep */
function share() {
  const l = life(), p = J().people[who(l)];
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), photo = new Image();
  const wrap = (text, y, size, colour, weight = 400) => {
    x.font = `${weight} ${size}px Fraunces, Georgia, serif`; x.fillStyle = colour;
    let line = '';
    for (const word of text.split(' ')) { if (x.measureText(line + word).width > 960) { x.fillText(line, 60, y); line = ''; y += size * 1.35; } line += word + ' '; }
    x.fillText(line, 60, y); return y + size * 1.35;
  };
  const finish = () => {
    x.fillStyle = '#5a1f2a'; x.fillRect(0, photo.width ? 620 : 0, 1080, 1350);
    let y = wrap(`${p.papers} · ${p.home} · 2026`, 690, 32, '#8fd3ff');
    y = wrap(p.name, y + 34, 70, '#ffffff', 700);
    y = wrap(verdict(l), y + 6, 38, '#dbe8f5') + 10;
    J().meters.forEach((m, i) => { x.font = '30px "Hanken Grotesk", Georgia, serif'; x.fillStyle = '#a9c3dc'; x.fillText(m, 60, y + i * 64); x.fillStyle = '#ffffff22'; x.fillRect(300, y - 22 + i * 64, 640, 24); x.fillStyle = '#ff5c8a'; x.fillRect(300, y - 22 + i * 64, 64 * l.m[i], 24); x.fillStyle = '#fff'; x.fillText(l.m[i], 970, y + i * 64); });
    x.font = '30px "Hanken Grotesk", Georgia, serif'; x.fillStyle = '#ffd9a0'; x.fillText(`Elsewhen · ${world.title} · thequizrealm.com/elsewhen`, 60, 1305);
    c.toBlob(async blob => {
      const file = new File([blob], 'my-elsewhen-life.png', {type: 'image/png'});
      if (navigator.canShare?.({files: [file]})) { try { await navigator.share({files: [file], title: 'My life in Elsewhen'}); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  };
  photo.onload = () => { const k = Math.max(1080 / photo.width, 620 / photo.height); x.drawImage(photo, (1080 - photo.width * k) / 2, (620 - photo.height * k) / 2, photo.width * k, photo.height * k); finish(); };
  photo.onerror = finish; photo.src = media(p.picture);
}

function page(html, cls = '') {
  const el = root.querySelector('.spage');
  root.dataset.view = cls;
  el.innerHTML = `<div class="sin">${html}</div>`; el.scrollTop = 0;
  const head = el.querySelector('h1,h2'); if (head) { head.tabIndex = -1; head.focus({preventScroll: true}); }
}
const REAL = [
 'In April 1918 the German offensive was halted short of Amiens. The Allies counter-attacked that summer, and Germany signed an armistice on 11 November 1918.',
 'The real peace was the Treaty of Versailles of June 1919, made after Germany was defeated. Germany had imposed the harsh Treaty of Brest-Litovsk on Russia in March 1918.',
 'German war planners did discuss a cleared border strip in Poland to be settled by Germans. The plan was not carried out in the First World War.',
 'No such war happened. France did fall to Germany in 1940, during the Second World War.',
 'In our history there was a Second World War, the Holocaust, in which six million Jews were murdered, and a Cold War.'
];
function opening(i = 0) {
  step = i; selected = null; mode = i ? 'their' : 'plain'; setDots([]);
  const [year, pic, [lat, lon], zoom, title, text] = S().opening[i], last = i === S().opening.length - 1;
  fly(lat, lon, zoom);
  page(`<div class="scard">${img(pic, title, 'shero')}<p class="sfiction">Fictional timeline</p><p class="syear">${E(year)}</p><h2>${E(title)}</h2><p>${E(text)}</p>${main() && REAL[i] ? `<details class="sreal"><summary>What really happened</summary><p>${E(REAL[i])}</p></details>` : ''}</div>
  <div class="sbar">${S().opening.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="srow">${i ? `<button data-s="opening" data-v="${i - 1}">Back</button>` : ''}<button class="primary" data-s="${last ? (life() || !J() ? 'choose' : 'cast') : 'opening'}" data-v="${i + 1}">${last ? (life() ? 'Continue your journey' : J() ? 'Choose who you are' : 'Choose a country') : 'Continue'}</button></div>
  ${last ? '' : `<button class="slink" data-s="${J() ? 'cast' : 'choose'}">Skip the opening</button>`}`, 'opening');
  preload([S().opening[i + 1]?.[1]].filter(Boolean));
}
function choose() {
  selected = null; mode = 'their';
  fly(30, 28, cv.clientWidth < 600 ? 2.9 : 3.1);
  /* on a narrow screen the crowded western dots would steal each other's taps; their cards remain */
  setDots(S().countries.map((c, i) => ({lat: c.at[0], lon: c.at[1], label: c.name, act: 'country', v: i, done: visited[c.id]})).filter(d => innerWidth >= 600 || !['France', 'Belgium'].includes(d.label)));
  const done = S().countries.filter(c => visited[c.id]).length;
  const all = done === S().countries.length;
  const l = life();
  page(`${!J() ? '' : l ? passportCard(l) : '<button class="sfeature" data-s="cast"><b>Live one life here</b><span>Pick a person and see what their papers allow.</span></button>'}
  ${l ? onward(l) : ''}
  <h2>${all ? 'Passport full' : 'Where do you want to go?'}</h2>
  <div class="stamps" aria-label="${done} of ${S().countries.length} visited">${S().countries.map(c => `<i class="${visited[c.id] ? 'on' : ''}" title="${E(c.name)}">${visited[c.id] ? E(c.name.slice(0, 2).toUpperCase()) : ''}</i>`).join('')}</div>
  <p class="smut">${all ? 'You have seen them all. Now compare the faiths, or test yourself again.' : `${done} of ${S().countries.length} stamped. A stamp means you crossed the border. Checked evidence and quiz scores are counted separately.`}</p>
  <div class="sextras"><button class="sfeature" data-s="faith" data-v="their"><b>How faith changed</b><span>Their religious map against ours.</span></button>
  ${hooks.mission ? '<button class="sfeature" data-s="mission"><b>Border Pass</b><span>A 12 case test of what you saw.</span></button>' : ''}</div>
  <div class="sgrid">${S().countries.map((c, i) => `<button class="stile" data-s="country" data-v="${i}">${img(c.cover, c.name)}<span><b>${E(c.name)}</b><small>${E([visited[c.id] ? 'Stamped' : c.ruled, get(key('evidence'), {})[c.id] ? 'Evidence checked' : '', get(key('quiz'), {})[c.id] === undefined ? '' : `Quiz ${get(key('quiz'), {})[c.id]}/${c.quiz.length}`].filter(Boolean).join(' · '))}</small></span></button>`).join('')}</div>
  ${hooks.archive ? `<button class="slink" data-s="archive">${main() ? 'Explore everything in the archive' : 'More about this world: map, films and challenge'}</button>` : ''}`, 'choose');
}
function country(i) {
  const c = S().countries[i];
  selected = c.id; mode = 'their';
  if (!life()) seeCountry(i);
  setDots([]);
  fly(c.at[0], c.at[1], ['Russia', 'India', 'United States', 'China', 'Brazil', 'Australia'].includes(c.name) ? 3.4 : ['Belgium', 'Syria'].includes(c.name) ? 9 : c.name === 'Central Africa' ? 4.5 : 6.5);
  preload(c.sectors.map(s => s[1]));
  page(`<button class="sback" data-s="choose">‹ All countries</button>
  ${life() ? chapterCard(i) : ''}
  <div class="shead">${img(c.cover, c.name, 'shero')}<div><small>${E(c.ruled)}</small><h1>${E(c.name)}</h1></div></div>
  <p class="slead">${E(c.lead)}</p>
  <div class="sstats">${c.stats.map(s => `<div><b>${E(s[1])}</b><small>${E(s[0])}</small></div>`).join('')}</div>
  ${life() ? '' : chapterCard(i)}
  <h3>Choose what to look at</h3>
  <div class="sgrid">${c.sectors.map((s, k) => `<button class="stile" data-s="sector" data-v="${i}.${k}">${c.sectors.findIndex(x => x[1] === s[1]) === k && s[1] !== c.cover ? img(s[1], s[2]) : `<div class="noimg">${icon(s[0])}</div>`}<span>${icon(s[0])}<b>${E(s[0])}</b><small>${E(s[2])}</small></span></button>`).join('')}</div>
  <button class="primary swide" data-s="quiz" data-v="${i}">Test and discuss</button>`, 'country');
}
function sector(i, k) {
  const c = S().countries[i], s = c.sectors[k], last = k === c.sectors.length - 1;
  page(`<button class="sback" data-s="country" data-v="${i}">‹ ${E(c.name)}</button>
  <nav class="schips">${c.sectors.map((x, n) => `<button data-s="sector" data-v="${i}.${n}" class="${n === k ? 'on' : ''}">${icon(x[0])}<span>${E(x[0])}</span></button>`).join('')}</nav>
  <figure class="sbig">${img(s[1], s[2])}<figcaption>Science fiction. AI-generated illustration of an imagined world</figcaption></figure>
  <p class="syear">${E(s[0])}</p><h2>${E(s[2])}</h2><p class="slead">${E(s[3])}</p>
  <details class="sreal" data-c="${E(c.id)}"><summary>What really happened</summary><p>${E(s[4])}</p></details>
  <div class="srow">${k ? `<button data-s="sector" data-v="${i}.${k - 1}">Previous</button>` : ''}<button class="primary" data-s="${last ? 'quiz' : 'sector'}" data-v="${last ? i : `${i}.${k + 1}`}">${last ? 'Test and discuss' : 'Next: ' + E(c.sectors[k + 1][0])}</button></div>`, 'sector');
  root.querySelector('.schips .on')?.scrollIntoView({block: 'nearest', inline: 'center'});
}
function quiz(i, n = 0, right = 0) {
  const c = S().countries[i];
  if (n >= c.quiz.length) return talk(i, right);
  const q = c.quiz[n];
  page(`<button class="sback" data-s="country" data-v="${i}">‹ ${E(c.name)}</button>
  <p class="syear">Question ${n + 1} of ${c.quiz.length}</p><h2>${E(q[0])}</h2>
  ${q[1].map((a, k) => `<button class="sopt" data-s="answer" data-v="${i}.${n}.${right}.${k}">${E(a)}</button>`).join('')}<div class="sfb" aria-live="polite"></div>`, 'quiz');
}
function answer(i, n, right, k, btn) {
  const q = S().countries[i].quiz[n], good = k === q[2];
  root.querySelectorAll('.sopt').forEach((b, x) => { b.disabled = true; if (x === q[2]) b.classList.add('right'); });
  if (!good) btn.classList.add('wrong');
  navigator.vibrate?.(good ? 15 : 60);
  root.querySelector('.sfb').innerHTML = `<p><b>${good ? 'Correct.' : 'Not quite.'}</b> ${E(q[3])}</p><button class="primary swide" data-s="quiz" data-v="${i}.${n + 1}.${right + good}">Continue</button>`;
  root.querySelector('.sfb').scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
function talk(i, right) {
  const done_ = S().countries[i].id; note_('quiz', done_, Math.max(get(key('quiz'), {})[done_] || 0, right));
  const c = S().countries[i], next = S().countries.findIndex(x => !visited[x.id]);
  page(`<button class="sback" data-s="country" data-v="${i}">‹ ${E(c.name)}</button>
  <p class="syear">${right} of ${c.quiz.length} correct. Now your view.</p><h2>${E(c.talk[0])}</h2>
  ${c.talk[1].map((o, k) => `<button class="sopt" data-s="opinion" data-v="${i}.${k}">${E(o[0])}</button>`).join('')}<div class="sfb" aria-live="polite"></div>
  <button class="slink" data-s="quiz" data-v="${i}.0.0">Try the questions again</button>
  <div class="snext" hidden>${next >= 0 ? `<button class="primary swide" data-s="country" data-v="${next}">Next: ${E(S().countries[next].name)}</button>` : ''}
  <button class="swide" data-s="faith" data-v="their">See how faith changed</button><button class="swide" data-s="choose">Choose another country</button></div>`, 'quiz');
}
function faith(which) {
  selected = null; mode = 'faith-' + which;
  const F = S().faiths;
  fly(28, 35, 1.7);
  setDots(F.notes.map((n, i) => ({lat: n[1][0], lon: n[1][1], label: n[0], act: 'note', v: i})));
  page(`<button class="sback" data-s="choose">‹ All countries</button><h2>How faith changed</h2>
  <div class="sswitch"><button data-s="faith" data-v="their" class="${which === 'their' ? 'on' : ''}">Their 2026</button><button data-s="faith" data-v="real" class="${which === 'real' ? 'on' : ''}">Our 2026</button></div>
  <div class="slegend">${Object.entries(F.colours).map(([k, v]) => `<span><i style="background:${v}"></i>${E(k)}</span>`).join('')}</div>
  <div class="snote" aria-live="polite"><p class="smut">Tap a marker to see what differs there.</p></div>
  ${F.notes.map((n, i) => `<button class="sopt" data-s="note" data-v="${i}">${E(n[0])}</button>`).join('')}
  <p class="smut">Largest faith in each country, simplified, and written from general knowledge. Most countries hold several.</p>`, 'faith');
}
function note(i) {
  const n = S().faiths.notes[i];
  fly(n[1][0], n[1][1], 6);
  root.querySelectorAll('.sopt').forEach(x => x.classList.toggle('on', x.dataset.v === String(i)));
  root.querySelector('.snote').innerHTML = `<div class="scard"><h3>${E(n[0])}</h3><p>${E(n[2])}</p></div>`;
  root.querySelector('.spage').scrollTo({top: 0, behavior: 'smooth'});
}

function onClick(e) {
  e.stopPropagation();
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const a = b.dataset.s, v = String(b.dataset.v ?? '').split('.').map(x => isNaN(x) ? x : +x);
  if (a === 'worlds') { const back = main() ? '[data-world="ww1"]' : `[data-story="${world.id}"]`; close(); hooks.worlds(); return document.querySelector(back)?.focus(); }
  if (a === 'archive') { close(); return hooks.archive(); }
  if (a === 'mission') { close(); return hooks.mission(); }
  if (['choose', 'country', 'sector', 'faith', 'opening', 'cast', 'ending'].includes(a)) remember(a, b.dataset.v ?? '');
  if (a === 'restart') remember('opening', 0);
  if (a === 'quiz' && !v[1]) remember(a, b.dataset.v);
  if (a === 'restart') return opening(0);
  if (a === 'sound') { document.getElementById('soundBtn').click(); b.textContent = document.getElementById('soundBtn').textContent; return; }
  if (a === 'cast') return cast();
  if (a === 'become') return become(v[0]);
  if (a === 'decide') return decide(v[0], v[1]);
  if (a === 'ending') return ending();
  if (a === 'share') return share();
  if (a === 'again') { const l = life(); if (l) set(key('past'), [{name: J().people[who(l)].name, line: verdict(l)}, ...get(key('past'), [])].slice(0, 10)); set(key('journey'), null); return cast(); }
  if (a === 'compare') { ours = !ours; return redraw(); }
  if (a === 'opening') return opening(v[0]);
  if (a === 'choose') return choose();
  if (a === 'country') return country(v[0]);
  if (a === 'sector') return sector(v[0], v[1]);
  if (a === 'quiz') return quiz(v[0], v[1] || 0, v[2] || 0);
  if (a === 'answer') return answer(v[0], v[1], v[2], v[3], b);
  if (a === 'opinion') {
    const o = S().countries[v[0]].talk[1][v[1]];
    root.querySelectorAll('.sopt').forEach(x => x.classList.toggle('on', x === b));
    root.querySelector('.sfb').innerHTML = `<div class="scard"><p>${E(o[1])}</p></div>`;
    root.querySelector('.snext').hidden = false;
    return root.querySelector('.sfb').scrollIntoView({block: 'nearest', behavior: 'smooth'});
  }
  if (a === 'faith') return faith(v[0]);
  if (a === 'note') return note(v[0]);
}

function open(w, h) {
  close(); world = w; hooks = h; visited = get('visited', {});
  root = document.createElement('div'); root.id = 'story';
  root.innerHTML = `<header><button data-s="worlds">‹ Worlds</button><b>${E(w.title)}</b><button data-s="sound">${get('sound', false) ? 'Sound on' : 'Sound off'}</button><button data-s="restart">Intro</button><button data-s="choose">Countries</button></header>
  <div class="smap"><canvas aria-label="Map"></canvas><div class="sdots"></div><button class="scompare" data-s="compare" hidden></button></div><main class="spage"></main>`;
  document.body.append(root); document.body.classList.add('story');
  cv = root.querySelector('canvas'); g = cv.getContext('2d'); ours = false; StoryMap.load(() => root && redraw());
  cam = {x: 10, y: -miller(35), k: scaleFor(1.4)};
  root.addEventListener('click', onClick);
  hidden = [...document.body.children].filter(el => el !== root && el.tagName !== 'SCRIPT' && !el.inert && !String(el.className).includes('qr-consent'));
  hidden.forEach(el => el.inert = true);
  root.addEventListener('toggle', e => { const id = e.target.dataset?.c; if (id && e.target.open) note_('evidence', id, true); }, true);
  /* tapping a highlighted country on the map opens it */
  cv.addEventListener('click', e => {
    if (root.dataset.view !== 'choose') return;
    const x = cam.x + (e.offsetX - cv.clientWidth / 2) / cam.k, y = cam.y + (e.offsetY - cv.clientHeight / 2) / cam.k;
    const name = StoryMap.hit(g, x, y), i = name ? S().countries.findIndex(c => c.id === name) : -1;
    if (i >= 0) { remember('country', i); country(i); }
  });
  let across = 0;
  /* keep the same view when the phone is turned */
  open.ro = new ResizeObserver(() => { const s = scaleFor(1); if (across && s) cam.k *= s / across; across = s; redraw(); });
  open.ro.observe(cv);
  trail = 'choose|'; history.pushState({elsewhen: ['choose', '']}, '');
  Object.keys(visited || {}).length || life() || get(key('pass'), {}).began ? choose() : opening(0);
}
function close() {
  if (!root) return;
  open.ro?.disconnect(); cancelAnimationFrame(anim); cancelAnimationFrame(raf); raf = 0;
  root.remove(); root = null; dots = [];
  hidden.forEach(el => el.inert = false); hidden = [];
  document.body.classList.remove('story');
}
return {open, close};
})();
