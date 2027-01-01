/* Interactive story: guided zoom, choose a country, open its sectors, then think it over. Mobile first. */
window.Story = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get = (k, d) => { try { return JSON.parse(localStorage.getItem('elsewhen.' + k)) ?? d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem('elsewhen.' + k, JSON.stringify(v)); } catch {} };
const ICON = {Politics:'M4 20h16M6 20V9m4 11V9m4 11V9m4 11V9M3 9l9-5 9 5z', Borders:'M5 3v18M5 4h12l-2 4 2 4H5', Economy:'M4 19V5m0 14h16M8 16v-5m4 5V8m4 8v-3', Religion:'M12 3v18M7 8h10', Cities:'M3 21h18M5 21V9l6-4v16m0-10h8v10', 'Daily life':'M12 12a4 4 0 100-8 4 4 0 000 8zm-8 9a8 8 0 0116 0'};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k] || ICON.Politics}"/></svg>`;
const miller = lat => StoryMap.miller(lat);
const S = () => window.STORY;

let ours = false, moving = false, root, world, hooks, cv, g, cam, anim = 0, raf = 0, mode = 'their', selected = null, dots = [], step = 0, visited;
const media = n => `media/ww1/${n}.jpg`;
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
  for (const d of dots) d.el.style.transform = `translate(${(d.lon - cam.x) * cam.k + w / 2}px,${(-miller(d.lat) - cam.y) * cam.k + h / 2}px)`;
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
let trail = null;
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
}
addEventListener('popstate', e => {
  if (!root) return;
  const step = e.state?.elsewhen;
  trail = step ? `${step[0]}|${step[1]}` : null;
  if (step) return go(step[0], step[1]);
  close(); hooks.worlds();
});
const seeCountry = i => { visited[S().countries[i].id] = true; set('visited', visited); };
const looked = {};
function page(html, cls = '') {
  const el = root.querySelector('.spage');
  root.dataset.view = cls;
  el.innerHTML = `<div class="sin">${html}</div>`; el.scrollTop = 0;
}
function opening(i = 0) {
  step = i; selected = null; mode = i ? 'their' : 'plain'; setDots([]);
  const [year, pic, [lat, lon], zoom, title, text] = S().opening[i], last = i === S().opening.length - 1;
  fly(lat, lon, zoom);
  page(`<div class="scard">${img(pic, title, 'shero')}<p class="syear">${E(year)}</p><h2>${E(title)}</h2><p>${E(text)}</p></div>
  <div class="sbar">${S().opening.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="srow">${i ? `<button data-s="opening" data-v="${i - 1}">Back</button>` : ''}<button class="primary" data-s="${last ? 'choose' : 'opening'}" data-v="${i + 1}">${last ? 'Choose a country' : 'Continue'}</button></div>
  ${last ? '' : '<button class="slink" data-s="choose">Skip the opening</button>'}`, 'opening');
  preload([S().opening[i + 1]?.[1]].filter(Boolean));
}
function choose() {
  selected = null; mode = 'their';
  fly(30, 28, cv.clientWidth < 600 ? 2.9 : 3.1);
  /* on a narrow screen the crowded western dots would steal each other's taps; their cards remain */
  setDots(S().countries.map((c, i) => ({lat: c.at[0], lon: c.at[1], label: c.name, act: 'country', v: i, done: visited[c.id]})).filter(d => innerWidth >= 600 || !['France', 'Belgium'].includes(d.label)));
  const done = S().countries.filter(c => visited[c.id]).length;
  const all = done === S().countries.length;
  page(`<h2>${all ? 'Passport full' : 'Where do you want to go?'}</h2>
  <div class="stamps" aria-label="${done} of ${S().countries.length} visited">${S().countries.map(c => `<i class="${visited[c.id] ? 'on' : ''}" title="${E(c.name)}">${visited[c.id] ? E(c.name.slice(0, 2).toUpperCase()) : ''}</i>`).join('')}</div>
  <p class="smut">${all ? 'You have seen all ten. Now compare the faiths, or face the Border Pass.' : `${done} of ${S().countries.length} stamped. Read three sectors or finish the questions to earn a stamp.`}</p>
  <div class="sextras"><button class="sfeature" data-s="faith" data-v="their"><b>How faith changed</b><span>Their religious map against ours.</span></button>
  <button class="sfeature" data-s="mission"><b>Border Pass</b><span>A 12 case test of what you saw.</span></button></div>
  <div class="sgrid">${S().countries.map((c, i) => `<button class="stile" data-s="country" data-v="${i}">${img(c.cover, c.name)}<span><b>${E(c.name)}</b><small>${visited[c.id] ? 'Stamped' : E(c.ruled)}</small></span></button>`).join('')}</div>
  <button class="slink" data-s="archive">Explore everything in the archive</button>`, 'choose');
}
function country(i) {
  const c = S().countries[i];
  selected = c.id; mode = 'their';
  setDots([]);
  fly(c.at[0], c.at[1], ['Russia', 'India'].includes(c.name) ? 3.4 : ['Belgium', 'Syria'].includes(c.name) ? 9 : c.name === 'Central Africa' ? 4.5 : 6.5);
  preload(c.sectors.map(s => s[1]));
  page(`<button class="sback" data-s="choose">‹ All countries</button>
  <div class="shead">${img(c.cover, c.name, 'shero')}<div><small>${E(c.ruled)}</small><h1>${E(c.name)}</h1></div></div>
  <p class="slead">${E(c.lead)}</p>
  <div class="sstats">${c.stats.map(s => `<div><b>${E(s[1])}</b><small>${E(s[0])}</small></div>`).join('')}</div>
  <h3>Choose what to look at</h3>
  <div class="sgrid">${c.sectors.map((s, k) => `<button class="stile" data-s="sector" data-v="${i}.${k}">${img(s[1], s[2])}<span>${icon(s[0])}<b>${E(s[0])}</b><small>${E(s[2])}</small></span></button>`).join('')}</div>
  <button class="primary swide" data-s="quiz" data-v="${i}">Test and discuss</button>`, 'country');
}
function sector(i, k) {
  const c = S().countries[i], s = c.sectors[k], last = k === c.sectors.length - 1;
  (looked[i] ||= new Set()).add(k); if (looked[i].size >= 3) seeCountry(i);
  page(`<button class="sback" data-s="country" data-v="${i}">‹ ${E(c.name)}</button>
  <nav class="schips">${c.sectors.map((x, n) => `<button data-s="sector" data-v="${i}.${n}" class="${n === k ? 'on' : ''}">${icon(x[0])}<span>${E(x[0])}</span></button>`).join('')}</nav>
  <figure class="sbig">${img(s[1], s[2])}<figcaption>AI-generated illustration of an imagined world</figcaption></figure>
  <p class="syear">${E(s[0])}</p><h2>${E(s[2])}</h2><p class="slead">${E(s[3])}</p>
  <details class="sreal"><summary>What really happened</summary><p>${E(s[4])}</p></details>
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
  seeCountry(i);
  const c = S().countries[i], next = S().countries.findIndex(x => !visited[x.id]);
  page(`<button class="sback" data-s="country" data-v="${i}">‹ ${E(c.name)}</button>
  <p class="syear">${right} of ${c.quiz.length} correct. Now your view.</p><h2>${E(c.talk[0])}</h2>
  ${c.talk[1].map((o, k) => `<button class="sopt" data-s="opinion" data-v="${i}.${k}">${E(o[0])}</button>`).join('')}<div class="sfb" aria-live="polite"></div>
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
  root.querySelector('.snote').innerHTML = `<div class="scard"><h3>${E(n[0])}</h3><p>${E(n[2])}</p></div>`;
  root.querySelector('.spage').scrollTo({top: 0, behavior: 'smooth'});
}

function onClick(e) {
  e.stopPropagation();
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const a = b.dataset.s, v = String(b.dataset.v ?? '').split('.').map(x => isNaN(x) ? x : +x);
  if (a === 'worlds') { close(); return hooks.worlds(); }
  if (a === 'archive') { close(); return hooks.archive(); }
  if (a === 'mission') { close(); return hooks.mission(); }
  if (['choose', 'country', 'sector', 'faith'].includes(a)) remember(a, b.dataset.v ?? '');
  if (a === 'quiz' && !v[1]) remember(a, b.dataset.v);
  if (a === 'restart') return opening(0);
  if (a === 'sound') { document.getElementById('soundBtn').click(); b.textContent = document.getElementById('soundBtn').textContent; return; }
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
  root.innerHTML = `<header><button data-s="worlds">‹ Worlds</button><b>${E(w.title)}</b><button data-s="sound">${get('sound', false) ? 'Sound on' : 'Sound off'}</button><button data-s="restart">Replay</button><button data-s="choose">Countries</button></header>
  <div class="smap"><canvas aria-label="Map"></canvas><div class="sdots"></div><button class="scompare" data-s="compare" hidden></button></div><main class="spage"></main>`;
  document.body.append(root); document.body.classList.add('story');
  cv = root.querySelector('canvas'); g = cv.getContext('2d'); ours = false; StoryMap.load(() => root && redraw());
  cam = {x: 10, y: -miller(35), k: scaleFor(1.4)};
  root.addEventListener('click', onClick);
  /* tapping a highlighted country on the map opens it */
  cv.addEventListener('click', e => {
    if (root.dataset.view !== 'choose') return;
    const x = cam.x + (e.offsetX - cv.clientWidth / 2) / cam.k, y = cam.y + (e.offsetY - cv.clientHeight / 2) / cam.k;
    const name = StoryMap.hit(g, x, y), i = name ? S().countries.findIndex(c => c.id === name) : -1;
    if (i >= 0) country(i);
  });
  let across = 0;
  /* keep the same view when the phone is turned */
  open.ro = new ResizeObserver(() => { const s = scaleFor(1); if (across && s) cam.k *= s / across; across = s; redraw(); });
  open.ro.observe(cv);
  trail = 'choose|'; history.pushState({elsewhen: ['choose', '']}, '');
  visited && Object.keys(visited).length ? choose() : opening(0);
}
function close() {
  if (!root) return;
  open.ro?.disconnect(); cancelAnimationFrame(anim); cancelAnimationFrame(raf); raf = 0;
  root.remove(); root = null; dots = [];
  document.body.classList.remove('story');
}
return {open, close};
})();
