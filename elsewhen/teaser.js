/* The opening globe: ten pins where history turned, and a card that tours them. Each stop flies there and lets the new borders run over the planet. */
window.Teaser = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* id, year, place on the globe, distance, question, what follows */
const LIST = [
 ['ww1', 'Spring 1918', [51.5, 11], 2.5, 'What if Germany had won the Great War?', 'The front breaks at Amiens. A century later, one empire prints five grades of human being on a passport.'],
 ['ottoman', '1683', [41, 29], 2.6, 'What if the Ottomans had never lost?', 'Vienna falls, and no treaty ever gives Hungary away. Now one machine empire listens to every street.'],
 ['axis', '1940', [51.5, -.1], 2.6, 'What if the Axis had won?', 'The army never leaves Dunkirk and London asks for terms. The regime reads your genes before your school report.'],
 ['nuclear1962', '27 October 1962', [23, -80], 2.8, 'What if one officer had said yes?', 'A submarine fires, and the plans run themselves. Sixty years on, the strong are those with clean water.'],
 ['baghdad', '1258', [33.3, 44.4], 2.6, 'What if Baghdad had held its walls?', 'The House of Wisdom does not burn. A thousand years of brilliance, and a thousand years of debt.'],
 ['rome', '410', [41.9, 12.5], 2.6, 'What if Rome had never fallen?', 'The gates stay shut. The legions still march, under floodlights, and most of humanity belongs to someone by contract.'],
 ['ussr', 'August 1991', [55.7, 50], 2.8, 'What if the tanks had not turned back?', 'The coup holds. Fifteen republics, one planning computer, and no memory of how close it was.'],
 ['plague', '1347', [43.5, 5], 2.6, 'What if the Black Death had never landed?', 'Tens of millions live who died in our world. With so many hands, nobody has to pay for them.'],
 ['nointernet', '1969', [36, -112], 2.8, 'What if nobody had built the internet?', 'The experiment is cancelled. Beautiful machines, each of them alone, and news that arrives on Thursday.'],
 ['tsunami', '11 March 2011', [37, 142], 2.6, 'What if the sea had stayed calm?', 'About 18,000 people go home for dinner. And nobody learns what the coast was trying to say.']
];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let el = null, i = -1, timer = 0, playing = false, hooks = null, token = 0;
const art = id => { const s = window.STORIES?.[id]; return id === 'ww1' ? 'media/ww1/place-berlin.jpg' : `media/${id}/${s?.card || 'istanbul-capital'}.jpg`; };
const has = id => id === 'ww1' || !!window.STORIES?.[id];
const list = () => LIST.filter(x => has(x[0]));
function pins() {
  const all = list(), id = all[i]?.[0], main = i >= 0 && StoryMap.ready(id) ? StoryMap.at(id, ...all[i][2]) : -1, names = i >= 0 && StoryMap.ready(id) ? StoryMap.states(id).filter(s => s.name && !s.wild && s.kind !== 'empty').sort((a, b) => (b.i === main) - (a.i === main) || b.area - a.area).slice(0, innerWidth < 821 ? 6 : 12).map(s => ({lat: StoryMap.unmiller(s.label[1]), lon: s.label[0], text: s.name})) : [];
  Globe.setMarks([...all.map((x, n) => ({lat: x[2][0], lon: x[2][1], text: x[4], img: art(x[0]), cls: 'teaser' + (n === i ? ' now' : ''), onClick: () => n === i ? hooks.enter(x[0]) : show(n, true)})), ...names]);
}
function show(n, hold) {
  const all = list(); i = (n + all.length) % all.length; const [id, year, at, dist, title, text] = all[i], mine = ++token;
  if (hold) pause();
  el.querySelector('.tcard').innerHTML = `<button class="tpic" data-t="enter" tabindex="-1" aria-hidden="true"><img src="${art(id)}" alt=""></button><div><small>${E(year)}</small><b>${E(title)}</b><p>${E(text)}</p><button class="primary" data-t="enter">Enter this world</button></div>`;
  el.querySelectorAll('.tdots button').forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  const next = new Image(); next.src = art(all[(i + 1) % all.length][0]);
  Globe.frame(innerWidth <= 820 ? el : null); Globe.fly(innerWidth <= 820 ? at[0] : at[0] - 9, at[1], innerWidth <= 820 ? dist : dist + .75); pins();
  const pol = hooks.polities(id);
  StoryMap.need(id).then(() => { if (mine !== token || !el) return; Globe.wave(pol, at[0], at[1], 2400); pins(); StoryMap.need(all[(i + 1) % all.length][0]).catch(() => {}); }).catch(() => {});
  clearTimeout(timer); if (playing) timer = setTimeout(() => document.hidden || el?.matches(':hover') || el?.contains(document.activeElement) ? again() : show(i + 1), 8500);
}
/* wait a little longer while someone is reading or has the window in the background */
function again() { clearTimeout(timer); if (playing) timer = setTimeout(() => document.hidden || el?.matches(':hover') ? again() : show(i + 1), 2500); }
function mark() { const b = el?.querySelector('[data-t=play]'); if (b) { b.textContent = playing ? '❚❚' : '▶'; b.setAttribute('aria-label', playing ? 'Pause the tour' : 'Play the tour'); } }
function pause() { playing = false; clearTimeout(timer); mark(); }
function open(h) {
  close(); hooks = h; el = document.createElement('section'); el.id = 'teaser'; el.setAttribute('aria-label', 'Tour of the ten worlds');
  el.innerHTML = `<div class="tcard" aria-live="off"></div><div class="tnav"><button data-t="prev" aria-label="Previous world">‹</button><div class="tdots">${list().map((x, n) => `<button data-t="to" data-n="${n}" aria-label="${E(x[4])}"></button>`).join('')}</div><button data-t="play"></button><button data-t="next" aria-label="Next world">›</button></div>`;
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return; e.stopPropagation(); const t = b.dataset.t;
    if (t === 'enter') return hooks.enter(list()[i][0]);
    if (t === 'prev') return show(i - 1, true); if (t === 'next') return show(i + 1, true); if (t === 'to') return show(+b.dataset.n, true);
    playing = !playing; mark(); if (playing) show(i + 1); else clearTimeout(timer);
  });
  document.getElementById('globeWrap').append(el); document.body.classList.add('teasing'); playing = !still; i = -1; mark();
  Globe.touched(() => { if (el) pause(); });
  /* first the whole Earth for a moment, then the first world */
  const mine = ++token, first = Math.max(0, list().findIndex(x => x[0] === h.first)); el.hidden = true;
  timer = setTimeout(() => { if (mine !== token || !el) return; el.hidden = false; show(first); }, still ? 0 : 1400);
  return el;
}
function close() { token++; clearTimeout(timer); playing = false; if (!el) return; el.remove(); el = null; i = -1; document.body.classList.remove('teasing'); Globe.touched(null); Globe.frame(null); Globe.solid(); }
const go = id => { const n = list().findIndex(x => x[0] === id); if (el && !el.hidden && n >= 0 && n !== i) show(n, true); };
return {open, close, go, list, art};
})();
