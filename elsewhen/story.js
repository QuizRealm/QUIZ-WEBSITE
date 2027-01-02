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

let ours = false, moving = false, root, world, hooks, cv, g, cam, anim = 0, raf = 0, mode = 'their', dots = [], step = 0, visited;
/* picked: the state that is lit on the map, here: the country whose page is open, homes: the state each country lies in */
let picked = null, here = -1, homes = null, sweep = null, rest = 0, glide = 0;
const media = n => `media/${world.id}/${n}.jpg`;
const img = (n, alt, cls = '') => `<img class="${cls}" src="${media(n)}" alt="${E(alt)}" decoding="async" onerror="this.classList.add('missing');this.removeAttribute('src');this.alt=''">`;
const preload = names => names.forEach(n => { const i = new Image(); i.src = media(n); });

/* ---------- the map ---------- */
function faithOf(now, theirs) {
  const F = S().faiths, name = StoryMap.oldName(now);
  if (theirs && F.theirs[name]) return F.theirs[name];
  const has = list => list.split(',').includes(name);
  return has(F.islam) ? 'Islam' : has(F.hindu) ? 'Hinduism' : has(F.buddhist) ? 'Buddhism' : has(F.jewish) ? 'Judaism' : has(F.secular) ? 'No religion or folk' : 'Christianity';
}
const table = () => ours || mode === 'faith-real' ? 'ours' : world.id;
const turn = x => ((x + 540) % 360 + 360) % 360 - 180;
function draw() {
  raf = 0;
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2);
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  cam.k = Math.max(StoryMap.minK(w, h), Math.min(StoryMap.maxK, cam.k)); cam.x = turn(cam.x); cam.y = StoryMap.clampY(cam, h);
  const faiths = mode.startsWith('faith');
  place(w, h);
  if (!moving) StoryMap.fresh();
  StoryMap[moving && !sweep ? 'slide' : 'draw'](g, cam, w, h, dpr, {
    id: table(), plain: mode === 'plain' && !ours, selected: picked, moving, pins: dots.filter(d => d.seen).map(d => [d.lat, d.lon, d.big ? 23 : 9]),
    reveal: sweep && !ours ? {x: sweep.x, y: sweep.y, r: sweep.r} : null,
    faith: faiths ? n => S().faiths.colours[faithOf(n, mode === 'faith-their')] : null, changed: mode === 'faith-their' ? n => faithOf(n, true) !== faithOf(n, false) : null
  });
  const sw = root.querySelector('.scompare'); sw.hidden = mode !== 'their'; sw.classList.toggle('ours', ours);
  sw.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(ours === !!i)));
}
const redraw = () => { raf ||= requestAnimationFrame(draw); };
/* while the map moves it is drawn with fewer details, and sharpened when it comes to rest */
const live = () => { moving = true; redraw(); clearTimeout(rest); rest = setTimeout(() => { moving = false; redraw(); }, 140); };
/* pins: a round photo where there is room, a dot where there is not */
function place(w, h) {
  const put = [];
  for (const d of dots) {
    const x = turn(d.lon - cam.x) * cam.k + w / 2, y = (-miller(d.lat) - cam.y) * cam.k + h / 2;
    d.seen = x > -24 && x < w + 24 && y > -24 && y < h + 24; d.el.style.display = d.seen ? '' : 'none'; if (!d.seen) continue;
    d.big = d.photo && put.every(p => Math.hypot(p[0] - x, p[1] - y) > 44); if (d.big) put.push([x, y]);
    d.el.classList.toggle('big', d.big); d.el.style.transform = `translate(${x}px,${y}px)`;
  }
}
/* zoom is "how many times the whole world's width" so it looks the same on any screen */
const scaleFor = zoom => Math.max(cv.clientWidth, cv.clientHeight * 1.2) / 360 * zoom;
function glideTo(to, ms = 1200) {
  const from = {...cam}, t0 = performance.now(); to.x = from.x + turn(to.x - from.x);
  cancelAnimationFrame(anim); cancelAnimationFrame(glide); clearTimeout(rest);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 1;
  const tick = now => {
    if (!root) return;
    const t = Math.min(1, (now - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    cam = {x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: from.k * (to.k / from.k) ** e};
    moving = t < 1; draw(); if (t < 1) anim = requestAnimationFrame(tick);
  };
  anim = requestAnimationFrame(tick);
}
const fly = (lat, lon, zoom, ms) => glideTo({x: lon, y: -miller(lat), k: scaleFor(zoom)}, ms);
function zoomAt(f, px = cv.clientWidth / 2, py = cv.clientHeight / 2) {
  const w = cv.clientWidth, h = cv.clientHeight, x = cam.x + (px - w / 2) / cam.k, y = cam.y + (py - h / 2) / cam.k;
  const k = Math.max(StoryMap.minK(w, h), Math.min(StoryMap.maxK, cam.k * f)); return {x: x - (px - w / 2) / k, y: y - (py - h / 2) / k, k};
}
/* the new borders run across the map from the place where history turned */
function spread([lat, lon]) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { sweep = null; return; }
  const mine = sweep = {x: lon, y: -miller(lat), r: 0}; let t0 = 0;
  const tick = now => {
    if (!root || sweep !== mine) return; if (!StoryMap.ready(world.id)) return requestAnimationFrame(tick);
    t0 ||= now; const t = (now - t0) / 2600; mine.r = 340 * t * t; if (t >= 1) sweep = null;
    redraw(); if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function setDots(list) {
  const layer = root.querySelector('.sdots');
  layer.innerHTML = list.map(d => `<button data-s="${d.act}" data-v="${E(d.v)}" class="${[d.photo ? 'pin' : '', d.done ? 'done' : '', d.now ? 'now' : ''].filter(Boolean).join(' ')}" aria-label="${E(d.label)}">${d.photo ? `<img src="${media(d.photo)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<span>${E(d.label)}</span></button>`).join('');
  dots = list.map((d, i) => ({...d, el: layer.children[i]})).sort((a, b) => !!b.now - !!a.now || !!a.done - !!b.done);
  redraw();
}
/* all twenty countries stay on the map, whatever page is open */
const pins = () => setDots(S().countries.map((c, i) => ({lat: c.at[0], lon: c.at[1], label: c.name, act: 'country', v: i, done: visited[c.id], now: i === here, photo: c.cover})));

/* ---------- a card for any state on the map ---------- */
const home = i => { if (!StoryMap.ready(world.id)) return null; homes ||= S().countries.map(c => StoryMap.at(world.id, c.at[0], c.at[1])); return homes[i] < 0 ? null : homes[i]; };
function hideState() { const el = root.querySelector('.sstate'); el.hidden = true; el.innerHTML = ''; picked = here >= 0 && !ours ? home(here) : null; redraw(); }
function showState(id, i, point) {
  const s = StoryMap.states(id)[i], el = root.querySelector('.sstate'); if (!s || s.kind === 'empty') return hideState();
  picked = i; home(0);
  const now = id === 'ours', inner = !now && StoryMap.inner(id), land = (now || inner) && point ? StoryMap.states('ours')[StoryMap.at('ours', ...point)] : null;
  const theirs = now && point ? StoryMap.states(world.id)[StoryMap.at(world.id, ...point)] : null;
  const today = now || inner ? [] : StoryMap.today(id, i), names = today.slice(0, 6).map(t => (t.part ? 'part of ' : '') + t.name).join(', ') + (today.length > 6 ? ` and ${today.length - 6} more` : '');
  const inside = S().countries.map((c, n) => [c, n]).filter(([c, n]) => now || inner ? land && StoryMap.sameName(land.name, c.id) : homes?.[n] === i);
  const title = inner && land ? land.name : s.name, kicker = now ? 'Our world today' : [inner && land ? s.name : s.kind === 'same' ? 'as in our world' : s.kind, s.cap ? 'capital ' + s.cap[0] : ''].filter(Boolean).join(' · ');
  const text = now ? (theirs && !StoryMap.inner(world.id) ? `In this world the same place belongs to: ${theirs.name}.` : '') : s.text || inside[0]?.[0].lead || 'History left this country much as it is in our world.';
  el.innerHTML = `<button class="sx" data-s="unstate" aria-label="Close this card">✕</button><small><i style="background:${E(s.color)}"></i>${E(kicker)}</small><b>${E(title)}</b>${text ? `<p>${E(text)}</p>` : ''}
  ${names && s.kind !== 'same' ? `<p class="stoday"><em>On today's map:</em> ${E(names)}</p>` : ''}
  ${inside.length ? `<div class="senter">${inside.map(([c, n]) => `<button data-s="country" data-v="${n}">${img(c.cover, '')}<span>${visited[c.id] ? 'Back to' : 'Enter'} ${E(c.name)}</span></button>`).join('')}</div>` : ''}`;
  el.hidden = false; el.scrollTop = 0; redraw();
}
/* fits a whole state into the frame */
function frameState(i) {
  const box = StoryMap.layer(world.id, 0)?.shapes[i]?.box, s = StoryMap.states(world.id)[i]; if (!box) return;
  const w = cv.clientWidth, h = cv.clientHeight, wide = box[2] - box[0], k = wide > 300 ? 6 * StoryMap.minK(w, h) : Math.min(w / (wide * 1.25 + 2), h / ((box[3] - box[1]) * 1.35 + 2));
  const far = wide > 150; glideTo({x: far ? s.label[0] : (box[0] + box[2]) / 2, y: far ? -s.label[1] : (box[1] + box[3]) / 2, k: Math.max(StoryMap.minK(w, h), Math.min(30, far ? Math.max(k, 3.2) : k))});
}
function gestures() {
  const pts = new Map(); let moved = 0, gap = 0, mid = null, v = [0, 0], t = 0, tap = [0, 0, 0];
  const spot = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const halt = () => { cancelAnimationFrame(anim); cancelAnimationFrame(glide); };
  cv.addEventListener('pointerdown', e => { halt(); cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, spot(e)); moved = pts.size > 1 ? 99 : 0; gap = 0; v = [0, 0]; t = e.timeStamp; });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const q = spot(e); pts.set(e.pointerId, q);
    if (pts.size === 1) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dt = Math.max(8, e.timeStamp - t); moved += Math.abs(dx) + Math.abs(dy); t = e.timeStamp; if (moved < 5) return;
      cam.x -= dx / cam.k; cam.y -= dy / cam.k; v = [v[0] * .6 + dx / dt * .4, v[1] * .6 + dy / dt * .4]; live();
    } else {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (gap) { cam = zoomAt(d / gap, ...m); cam.x -= (m[0] - mid[0]) / cam.k; cam.y -= (m[1] - mid[1]) / cam.k; live(); }
      gap = d; mid = m;
    }
  });
  const up = e => {
    if (!pts.delete(e.pointerId) || e.type !== 'pointerup') return; gap = 0; if (pts.size) return;
    const q = spot(e);
    if (moved < 6) {
      const again = e.timeStamp - tap[2] < 330 && Math.hypot(q[0] - tap[0], q[1] - tap[1]) < 28; tap = [q[0], q[1], e.timeStamp];
      if (again) return glideTo(zoomAt(2.1, ...q), 380);
      const lon = turn(cam.x + (q[0] - cv.clientWidth / 2) / cam.k), lat = StoryMap.unmiller(-(cam.y + (q[1] - cv.clientHeight / 2) / cam.k)), id = table(), i = mode === 'plain' && !ours ? -1 : StoryMap.at(id, lat, lon);
      return i < 0 || mode.startsWith('faith') ? hideState() : showState(id, i, [lat, lon]);
    }
    /* let go while moving: the map glides on for a moment */
    if (e.timeStamp - t > 60 || Math.hypot(...v) < .12 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = performance.now(); const run = now => { if (!root) return; const dt = Math.min(40, now - last); last = now; cam.x -= v[0] * dt / cam.k; cam.y -= v[1] * dt / cam.k; const f = Math.exp(-dt / 240); v = [v[0] * f, v[1] * f]; live(); if (Math.hypot(...v) > .02) glide = requestAnimationFrame(run); }; glide = requestAnimationFrame(run);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); halt(); cam = zoomAt(Math.exp(-Math.max(-120, Math.min(120, e.deltaMode ? e.deltaY * 30 : e.deltaY)) * .0022), ...spot(e)); live(); }, {passive: false});
  cv.addEventListener('keydown', e => {
    const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); cam.x += d[0] * 70 / cam.k; cam.y += d[1] * 70 / cam.k; live(); }
    else if (e.key === '+' || e.key === '=') glideTo(zoomAt(1.5), 250); else if (e.key === '-') glideTo(zoomAt(1 / 1.5), 250);
  });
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
  away(); mode = 'their'; setDots([]); fly(30, 25, 2.4);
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
  away(); mode = 'their'; setDots([]); fly(30, 25, 2.4);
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

/* leaves the country that was open */
function away() { here = -1; picked = null; root.querySelector('.sstate').hidden = true; }
/* the bar with all countries: one tap to any of them, from anywhere */
function bar() {
  const el = root.querySelector('.sstrip'), done = S().countries.filter(c => visited[c.id]).length;
  el.querySelector('.scount').innerHTML = `<b>${done}</b>/${S().countries.length}`; el.querySelector('.scount').setAttribute('aria-label', `${done} of ${S().countries.length} countries visited. Open the overview`);
  el.querySelectorAll('.sroll button').forEach((b, i) => { b.classList.toggle('on', i === here); b.classList.toggle('done', !!visited[S().countries[i].id]); if (i === here) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const roll = el.querySelector('.sroll'), on = roll.querySelector('.on'); if (on) roll.scrollTo({left: on.offsetLeft - roll.clientWidth / 2 + on.offsetWidth / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
const beside = i => { const n = S().countries.length, a = (i + n - 1) % n, b = (i + 1) % n, c = S().countries; return `<nav class="sbeside" aria-label="Other countries"><button data-s="country" data-v="${a}">${img(c[a].cover, '')}<span><small>‹ Previous</small>${E(c[a].name)}</span></button><button data-s="country" data-v="${b}"><span><small>Next ›</small>${E(c[b].name)}</span>${img(c[b].cover, '')}</button></nav><button class="swide" data-s="choose">Back to the map and all countries</button>`; };
const close_ = (label, a, v) => `<div class="stop"><button class="sback" data-s="${a}" ${v === undefined ? '' : `data-v="${v}"`}>‹ ${E(label)}</button><button class="sx" data-s="choose" aria-label="Close and go back to the map">✕</button></div>`;
function page(html, cls = '') {
  const el = root.querySelector('.spage');
  root.dataset.view = cls; delete root.dataset.map; bar();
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
  away(); step = i; mode = i ? 'their' : 'plain'; setDots([]);
  const [year, pic, [lat, lon], zoom, title, text] = S().opening[i], last = i === S().opening.length - 1;
  fly(lat, lon, zoom); if (i === 1) spread(S().opening[0][2]); else sweep = null;
  page(`<div class="scard">${img(pic, title, 'shero')}<p class="sfiction">Fictional timeline</p><p class="syear">${E(year)}</p><h2>${E(title)}</h2><p>${E(text)}</p>${main() && REAL[i] ? `<details class="sreal"><summary>What really happened</summary><p>${E(REAL[i])}</p></details>` : ''}</div>
  <div class="sbar">${S().opening.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="srow">${i ? `<button data-s="opening" data-v="${i - 1}">Back</button>` : ''}<button class="primary" data-s="${last ? (life() || !J() ? 'choose' : 'cast') : 'opening'}" data-v="${i + 1}">${last ? (life() ? 'Continue your journey' : J() ? 'Choose who you are' : 'Choose a country') : 'Continue'}</button></div>
  ${last ? '' : `<button class="slink" data-s="${J() ? 'cast' : 'choose'}">Skip the opening</button>`}`, 'opening');
  preload([S().opening[i + 1]?.[1]].filter(Boolean));
}
function choose() {
  away(); sweep = null; mode = 'their';
  if (choose.seen !== world.id) { choose.seen = world.id; fly(...S().opening.at(-1)[2], cv.clientWidth < 600 ? 2.6 : 2.2); }
  else glideTo({x: cam.x, y: cam.y, k: Math.min(cam.k, scaleFor(3))}, 700);
  pins();
  const done = S().countries.filter(c => visited[c.id]).length;
  const all = done === S().countries.length;
  const l = life();
  page(`${!J() ? '' : l ? passportCard(l) : '<button class="sfeature" data-s="cast"><b>Live one life here</b><span>Pick a person and see what their papers allow.</span></button>'}
  ${l ? onward(l) : ''}
  <h2>${all ? 'Passport full' : 'Where do you want to go?'}</h2>
  <p class="smut">Drag and zoom the map. Tap a photo to enter a country, or any land to see who rules it.</p>
  <div class="stamps" aria-label="${done} of ${S().countries.length} visited">${S().countries.map(c => `<i class="${visited[c.id] ? 'on' : ''}" title="${E(c.name)}">${visited[c.id] ? E(c.name.slice(0, 2).toUpperCase()) : ''}</i>`).join('')}</div>
  <p class="smut">${all ? 'You have seen them all. Now compare the faiths, or test yourself again.' : `${done} of ${S().countries.length} stamped. A stamp means you crossed the border. Checked evidence and quiz scores are counted separately.`}</p>
  <div class="sextras"><button class="sfeature" data-s="faith" data-v="their"><b>How faith changed</b><span>Their religious map against ours.</span></button>
  ${hooks.mission ? '<button class="sfeature" data-s="mission"><b>Border Pass</b><span>A 12 case test of what you saw.</span></button>' : ''}</div>
  <div class="sgrid">${S().countries.map((c, i) => `<button class="stile" data-s="country" data-v="${i}">${img(c.cover, c.name)}<span><b>${E(c.name)}</b><small>${E([visited[c.id] ? 'Stamped' : c.ruled, get(key('evidence'), {})[c.id] ? 'Evidence checked' : '', get(key('quiz'), {})[c.id] === undefined ? '' : `Quiz ${get(key('quiz'), {})[c.id]}/${c.quiz.length}`].filter(Boolean).join(' · '))}</small></span></button>`).join('')}</div>
  <details class="sstates"><summary></summary><div></div></details>
  ${hooks.archive ? `<button class="slink" data-s="archive">${main() ? 'Explore everything in the archive' : 'More about this world: map, films and challenge'}</button>` : ''}`, 'choose');
  powers();
}
/* every state of this world, largest first */
function powers() {
  const el = root.querySelector('.sstates'); if (!el || !StoryMap.ready(world.id)) return;
  const list = StoryMap.states(world.id).filter(x => x.kind !== 'empty' && x.name).sort((a, b) => b.area - a.area), inner = StoryMap.inner(world.id);
  el.querySelector('summary').textContent = inner ? 'What the colours mean' : `All ${list.length} states and peoples of this world`;
  el.querySelector('div').innerHTML = list.map(x => `<button data-s="state" data-v="${x.i}"><i style="background:${E(x.color)}"></i>${E(x.name)}</button>`).join('');
}
function country(i) {
  const c = S().countries[i];
  mode = 'their'; ours = false; sweep = null; here = i; root.querySelector('.sstate').hidden = true; picked = home(i);
  if (!life()) seeCountry(i);
  pins();
  fly(c.at[0], c.at[1], ['Russia', 'India', 'United States', 'America', 'China', 'Brazil', 'Australia', 'Canada', 'The Americas'].includes(c.name) ? 3.4 : ['Belgium', 'Syria', 'Mount Lebanon', 'Jerusalem and Palestine'].includes(c.name) ? 9 : c.name === 'Central Africa' ? 4.5 : 6.5);
  preload(c.sectors.map(s => s[1]));
  page(`${close_('Map and all countries', 'choose')}
  ${life() ? chapterCard(i) : ''}
  <div class="shead">${img(c.cover, c.name, 'shero')}<div><small>${E(c.ruled)}</small><h1>${E(c.name)}</h1></div></div>
  <p class="slead">${E(c.lead)}</p>
  <div class="sstats">${c.stats.map(s => `<div><b>${E(s[1])}</b><small>${E(s[0])}</small></div>`).join('')}</div>
  ${life() ? '' : chapterCard(i)}
  <h3>Choose what to look at</h3>
  <div class="sgrid">${c.sectors.map((s, k) => `<button class="stile" data-s="sector" data-v="${i}.${k}">${c.sectors.findIndex(x => x[1] === s[1]) === k && s[1] !== c.cover ? img(s[1], s[2]) : `<div class="noimg">${icon(s[0])}</div>`}<span>${icon(s[0])}<b>${E(s[0])}</b><small>${E(s[2])}</small></span></button>`).join('')}</div>
  <button class="primary swide" data-s="quiz" data-v="${i}">Test and discuss</button>${beside(i)}`, 'country');
}
function sector(i, k) {
  const c = S().countries[i], s = c.sectors[k], last = k === c.sectors.length - 1;
  if (here !== i) { here = i; mode = 'their'; picked = home(i); pins(); fly(c.at[0], c.at[1], 6); }
  page(`${close_(c.name, 'country', i)}
  <nav class="schips">${c.sectors.map((x, n) => `<button data-s="sector" data-v="${i}.${n}" class="${n === k ? 'on' : ''}">${icon(x[0])}<span>${E(x[0])}</span></button>`).join('')}</nav>
  <figure class="sbig">${img(s[1], s[2])}<figcaption>Science fiction. AI-generated illustration of an imagined world</figcaption></figure>
  <p class="syear">${E(s[0])}</p><h2>${E(s[2])}</h2><p class="slead">${E(s[3])}</p>
  <details class="sreal" data-c="${E(c.id)}"><summary>What really happened</summary><p>${E(s[4])}</p></details>
  <div class="srow">${k ? `<button data-s="sector" data-v="${i}.${k - 1}">Previous</button>` : ''}<button class="primary" data-s="${last ? 'quiz' : 'sector'}" data-v="${last ? i : `${i}.${k + 1}`}">${last ? 'Test and discuss' : 'Next: ' + E(c.sectors[k + 1][0])}</button></div>${beside(i)}`, 'sector');
  root.querySelector('.schips .on')?.scrollIntoView({block: 'nearest', inline: 'center'});
}
function quiz(i, n = 0, right = 0) {
  const c = S().countries[i];
  if (n >= c.quiz.length) return talk(i, right);
  const q = c.quiz[n];
  page(`${close_(c.name, 'country', i)}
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
  page(`${close_(c.name, 'country', i)}
  <p class="syear">${right} of ${c.quiz.length} correct. Now your view.</p><h2>${E(c.talk[0])}</h2>
  ${c.talk[1].map((o, k) => `<button class="sopt" data-s="opinion" data-v="${i}.${k}">${E(o[0])}</button>`).join('')}<div class="sfb" aria-live="polite"></div>
  <button class="slink" data-s="quiz" data-v="${i}.0.0">Try the questions again</button>
  <div class="snext" hidden>${next >= 0 ? `<button class="primary swide" data-s="country" data-v="${next}">Next: ${E(S().countries[next].name)}</button>` : ''}
  <button class="swide" data-s="faith" data-v="their">See how faith changed</button><button class="swide" data-s="choose">Choose another country</button></div>`, 'quiz');
}
function faith(which) {
  away(); ours = false; sweep = null; mode = 'faith-' + which;
  const F = S().faiths;
  fly(28, 35, 1.7);
  setDots(F.notes.map((n, i) => ({lat: n[1][0], lon: n[1][1], label: n[0], act: 'note', v: i})));
  page(`${close_('Map and all countries', 'choose')}<h2>How faith changed</h2>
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
  if (a === 'compare') { ours = v[0] === 'ours'; sweep = null; hideState(); return redraw(); }
  if (a === 'unstate') return hideState();
  if (a === 'state') { showState(world.id, v[0]); frameState(v[0]); if (innerWidth < 900) root.querySelector('.spage').scrollTo({top: 0, behavior: 'smooth'}); return; }
  if (a === 'zoom') return v[0] === 'all' ? glideTo({x: 12, y: -miller(22), k: StoryMap.minK(cv.clientWidth, cv.clientHeight)}, 700) : glideTo(zoomAt(v[0] === 'in' ? 1.8 : 1 / 1.8), 320);
  if (a === 'big') { if (root.dataset.map) delete root.dataset.map; else root.dataset.map = 'big'; b.textContent = root.dataset.map ? 'Close map' : 'Large map'; b.setAttribute('aria-pressed', String(!!root.dataset.map)); return; }
  if (a === 'roll') return root.querySelector('.sroll').scrollBy({left: v[0] * 320, behavior: 'smooth'});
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
  close(); world = w; hooks = h; visited = get(key('visited'), {}); picked = null; here = -1; homes = null; sweep = null;
  root = document.createElement('div'); root.id = 'story';
  root.innerHTML = `<header><button data-s="worlds">‹ Worlds</button><b>${E(w.title)}</b><button data-s="sound">${get('sound', false) ? 'Sound on' : 'Sound off'}</button><button data-s="restart">Intro</button><button data-s="choose">Map</button></header>
  <nav class="sstrip" aria-label="Countries of this world"><button class="scount" data-s="choose"></button><button class="sarrow" data-s="roll" data-v="-1" aria-label="Show earlier countries">‹</button><div class="sroll">${S().countries.map((c, i) => `<button data-s="country" data-v="${i}"><img src="${media(c.cover)}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><span>${E(c.name)}</span></button>`).join('')}</div><button class="sarrow" data-s="roll" data-v="1" aria-label="Show more countries">›</button></nav>
  <div class="smap"><canvas tabindex="0" aria-label="Map of this world. Drag to move, pinch or scroll to zoom, tap a land to see who rules it."></canvas><div class="sdots"></div>
  <div class="scompare" role="group" aria-label="Which borders" hidden><button data-s="compare" data-v="their" aria-pressed="true">This world</button><button data-s="compare" data-v="ours" aria-pressed="false">Our world</button></div>
  <div class="szoom"><button data-s="zoom" data-v="in" aria-label="Zoom in">+</button><button data-s="zoom" data-v="out" aria-label="Zoom out">−</button><button data-s="zoom" data-v="all" aria-label="Show the whole world"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg></button></div>
  <button class="sbigger" data-s="big" aria-pressed="false">Large map</button><aside class="sstate" aria-live="polite" hidden></aside></div><main class="spage"></main>`;
  document.body.append(root); document.body.classList.add('story');
  cv = root.querySelector('canvas'); g = cv.getContext('2d'); ours = false; choose.seen = ''; let known = false;
  StoryMap.load(w.id, () => { if (!root || world !== w) return; if (!known && StoryMap.ready(w.id)) { known = true; homes = null; if (here >= 0) picked = home(here); powers(); } redraw(); });
  cam = {x: 10, y: -miller(35), k: scaleFor(1.4)};
  root.addEventListener('click', onClick);
  hidden = [...document.body.children].filter(el => el !== root && el.tagName !== 'SCRIPT' && !el.inert && !String(el.className).includes('qr-consent'));
  hidden.forEach(el => el.inert = true);
  root.addEventListener('toggle', e => { const id = e.target.dataset?.c; if (id && e.target.open) note_('evidence', id, true); }, true);
  gestures();
  let across = 0;
  /* keep the same view when the phone is turned */
  open.ro = new ResizeObserver(() => { const s = scaleFor(1); if (across && s) cam.k *= s / across; across = s; redraw(); });
  open.ro.observe(cv);
  trail = 'choose|'; history.pushState({elsewhen: ['choose', '']}, '');
  Object.keys(visited || {}).length || life() || get(key('pass'), {}).began ? choose() : opening(0);
}
function close() {
  if (!root) return;
  open.ro?.disconnect(); cancelAnimationFrame(anim); cancelAnimationFrame(glide); cancelAnimationFrame(raf); clearTimeout(rest); raf = 0; sweep = null;
  root.remove(); root = null; dots = [];
  hidden.forEach(el => el.inert = false); hidden = [];
  document.body.classList.remove('story');
}
return {open, close};
})();
