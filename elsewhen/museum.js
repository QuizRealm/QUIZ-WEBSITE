/* The museum: one hall for every world, filled by visiting countries and passing borders. */
window.Museum = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get = (k, d) => { try { return JSON.parse(localStorage.getItem('elsewhen.' + k)) ?? d; } catch { return d; } };
/* visits needed for the first, second, third ... object of a hall */
const NEED = [1, 3, 5, 7, 9, 11, 13, 15, 18, 20];
/* the Ottoman hall has no older page with objects, so they live here */
const OTTOMAN = {id: 'ottoman', accent: '#2f9e7a', style: 'imperial', artifacts: [
 ['passport', 'Subject of the Empire', 'Class: frontier', 'Valid inside the wall', 'The chip inside reports every market and every bus stop. People wrap it in foil, and are fined for owning foil.'],
 ['note', 'One Hundred Kurush', 'Imperial Treasury', 'Yüz Kuruş', 'The eyes of the portrait follow you. Market women fold it face down.'],
 ['ticket', 'Hejaz Express', 'Vienna to Medina', 'Seat 14, quiet car', 'Forty hours, eleven checks of your papers and one free glass of tea. In our world the Hejaz Railway reached Medina in 1908.'],
 ['poster', 'The palace hears you', 'Speak clearly', 'Report a silence', 'In our world the telegraph already let the sultans watch their provinces. Here it grew up.'],
 ['device', 'Loyalty Watch', 'Score today: 71', 'Below 60: no train', 'It takes off two points if you are quiet for too long.'],
 ['device', 'Street Radio', 'Channel 1 of 1', 'Volume: fixed', 'It cannot be switched off. Children learn to sleep with it.']]};
let hooks, root = null, at = 0, hidden = [], view = null;
const story = id => id === 'ww1' ? window.STORY : window.STORIES?.[id];
const key = (k, id) => id === 'ww1' ? k : k + '.' + id;
const halls = () => ['ww1', ...Object.keys(window.STORIES || {})];
const title = id => id === 'ww1' ? 'Germany wins the Great War' : story(id).title;
/* everything that can hang in one hall */
function pieces(id) {
  const s = story(id), seen = get(key('visited', id), {}), been = s.countries.filter(c => seen[c.id]).length, older = id === 'ottoman' ? OTTOMAN : hooks.older(id), old = id === 'ottoman' ? [] : hooks.oldUnlocked(id);
  const objects = (older?.artifacts || []).map((a, i) => ({k: 'o' + i, name: a[1], text: a[4], html: hooks.art(older, i), open: been >= NEED[i] || !!old[i], how: NEED[i] === 1 ? 'Visit one country' : `Visit ${NEED[i]} countries`}));
  const pass = get(key('pass', id), {}), P = id === 'ww1' ? null : window.PASSES?.get?.(id) || null, names = ['first', 'second', 'third'];
  const prize = hooks.prizes(id).map((p, i) => ({k: 'p' + i, name: `Border Pass, ${names[i]} region`, text: p[1], html: p[0], open: (pass.gates || 0) > i || !!pass.done, how: `Win the ${names[i]} region of the Border Pass`}));
  const used = new Map();
  for (const c of s.countries) for (const [img, cap, line] of [[c.cover, c.name, c.lead], ...c.sectors.map(x => [x[1], x[2], x[3]])]) { const p = used.get(img); if (p) { p.in.push(c); continue; } used.set(img, {img, cap, line, in: [c]}); }
  const photos = [...used.values()].map((p, i) => { const c = p.in.find(c => seen[c.id]) || p.in[0]; return {k: 'f' + i, name: p.cap, text: p.line, from: c.name, html: `<img src="media/${id}/${E(p.img)}.jpg" alt="${E(p.cap)}" loading="lazy" decoding="async" onerror="this.closest('.mitem')?.classList.add('gone')">`, open: p.in.some(c => seen[c.id]), how: `Visit ${p.in[0].name}`}; });
  return {objects, prize, photos, been, all: [...objects, ...prize, ...photos]};
}
const tally = id => { const a = pieces(id).all; return [a.filter(x => x.open).length, a.length]; };
const count = h => { hooks = h || hooks; try { return halls().reduce((n, id) => n + tally(id)[0], 0); } catch (e) { console.error('museum', e); return 0; } };
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z"/></svg>';
const item = x => x.open ? `<button class="mitem" data-m="see" data-k="${x.k}">${x.html}<span>${E(x.name)}</span></button>` : `<div class="mitem locked">${LOCK}<span>${E(x.how)}</span></div>`;
function hall(n) {
  const ids = halls(); at = (n + ids.length) % ids.length; const id = ids[at], p = pieces(id), [got, all] = tally(id), s = story(id), last = s.opening.at(-1), sum = ids.reduce((a, x) => { const t = tally(x); return [a[0] + t[0], a[1] + t[1]]; }, [0, 0]);
  root.querySelector('header span').textContent = `${sum[0]} of ${sum[1]} collected`;
  root.querySelector('.mhalls').innerHTML = ids.map((x, k) => { const t = tally(x); return `<button data-m="hall" data-n="${k}" class="${k === at ? 'on' : ''}" ${k === at ? 'aria-current="page"' : ''}><img src="${Teaser.art(x)}" alt="" loading="lazy"><span>${E(title(x))}<small>${t[0]} of ${t[1]}</small></span></button>`; }).join('');
  const shelf = (name, note, list) => list.length ? `<h3>${name} <small>${list.filter(x => x.open).length} of ${list.length}</small></h3><p class="smut">${note}</p><div class="mgrid ${name === 'Photographs' ? 'photos' : ''}">${[...list].sort((a, b) => b.open - a.open).map(item).join('')}</div>` : '';
  const main = root.querySelector('main');
  main.innerHTML = `<div class="mhero"><img src="${Teaser.art(id)}" alt=""><div><small>Hall ${at + 1} of ${ids.length}</small><h2 tabindex="-1">${E(title(id))}</h2><p>${E(got ? last[5] : 'This hall is still empty. Every country you visit in this world hangs something on its walls.')}</p><div class="mbar" role="img" aria-label="${got} of ${all} collected"><i style="width:${Math.round(got / all * 100)}%"></i></div><button class="primary" data-m="enter">${p.been ? `Go on: ${p.been} of ${s.countries.length} countries visited` : 'Enter this world'}</button></div></div>
  ${shelf('Objects', 'Papers, money and machines that were never made.', p.objects)}${shelf('Trophies', 'One for every region you get right in the Border Pass.', p.prize)}${shelf('Photographs', 'Taken where you have been. AI-generated pictures of an imagined world.', p.photos)}
  <nav class="sbeside"><button data-m="hall" data-n="${at - 1}"><span><small>‹ Previous hall</small>${E(title(ids[(at - 1 + ids.length) % ids.length]))}</span></button><button data-m="hall" data-n="${at + 1}"><span><small>Next hall ›</small>${E(title(ids[(at + 1) % ids.length]))}</span></button></nav>`;
  main.scrollTop = 0; const on = root.querySelector('.mhalls .on'), bar = root.querySelector('.mhalls'); bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2 + on.offsetWidth / 2;
}
function see(k) {
  const list = pieces(halls()[at]).all.filter(x => x.open), n = list.findIndex(x => x.k === k), x = list[n]; if (!x) return;
  view = k; let box = root.querySelector('.mview'); if (!box) { box = document.createElement('div'); box.className = 'mview'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); root.append(box); }
  box.innerHTML = `<div><button class="sx" data-m="shut" aria-label="Close">✕</button><figure>${x.html.replace('loading="lazy"', '')}</figure><b>${E(x.name)}</b>${x.from ? `<small>${E(x.from)}</small>` : ''}<p>${E(x.text)}</p>${list.length > 1 ? `<div class="row"><button data-m="see" data-k="${list[(n - 1 + list.length) % list.length].k}">‹ Previous</button><button data-m="see" data-k="${list[(n + 1) % list.length].k}">Next ›</button></div>` : ''}</div>`;
  box.querySelector('.sx').focus({preventScroll: true});
}
function shut() { const k = view; view = null; root.querySelector('.mview')?.remove(); root.querySelector(`main [data-k="${k}"]`)?.focus({preventScroll: true}); }
function onKey(e) { if (!root) return; if (e.key === 'Escape') { e.preventDefault(); if (view) shut(); else close(true); } else if (view && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) root.querySelectorAll('.mview .row button')[e.key === 'ArrowLeft' ? 0 : 1]?.click(); }
function open(h, id) {
  close(); hooks = h; root = document.createElement('section'); root.id = 'museum'; root.setAttribute('aria-label', 'Museum');
  root.innerHTML = '<header><button data-m="close">‹ Back</button><b>Museum of things that never existed</b><span></span></header><nav class="mhalls" aria-label="Halls"></nav><main></main>';
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) { if (e.target.classList?.contains('mview')) shut(); return; } e.stopPropagation(); const m = b.dataset.m;
    if (m === 'close') return close(true); if (m === 'hall') { hall(+b.dataset.n); return root.querySelector('h2').focus({preventScroll: true}); } if (m === 'see') return see(b.dataset.k); if (m === 'shut') return shut();
    if (m === 'enter') { const w = halls()[at]; close(); return hooks.enter(w); }
  });
  document.body.append(root); document.body.classList.add('story');
  hidden = [...document.body.children].filter(x => x !== root && x.tagName !== 'SCRIPT' && !x.inert && !String(x.className).includes('qr-consent')); hidden.forEach(x => x.inert = true);
  addEventListener('keydown', onKey);
  /* start in the hall with the most to see */
  const ids = halls(), best = id ? ids.indexOf(id) : ids.map((x, n) => [tally(x)[0], -n]).reduce((a, x, n, l) => x[0] > l[a][0] ? n : a, 0); hall(Math.max(0, best)); root.querySelector('h2').focus({preventScroll: true});
}
function close(back) { if (!root) return; root.remove(); root = null; view = null; removeEventListener('keydown', onKey); hidden.forEach(x => x.inert = false); hidden = []; document.body.classList.remove('story'); if (back) hooks.back(); }
return {open, close, count};
})();
