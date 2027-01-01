/* Magazine-style pages for worlds that have in-depth material. */
window.Deep = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const of = w => window.DEEP?.[w?.id];
const slug = s => String(s).toLowerCase().replace(/\s+/g, '-');
const src = (D, name) => `${D.media}${name}.jpg`;
const pic = (D, name, alt, cls = 'photo') => `<img class="${cls}" src="${E(src(D, name))}" alt="${E(alt)}" loading="lazy" onerror="this.remove()">`;
const tile = (D, img, attr, title, sub) => `<button class="tile" ${attr}>${pic(D, img, '', 'shot')}<span><b>${E(title)}</b>${sub ? `<small>${E(sub)}</small>` : ''}</span></button>`;
const blocImg = (w, D, name) => D.places[D.blocs[name][0].split(/[ (]/)[0]] ? 'place-' + slug(D.blocs[name][0].split(/[ (]/)[0]) : name === 'German Central Africa' ? 'place-kinshasa' : null;

function top(w, D) {
  return `<div class="hero">${pic(D, 'place-berlin', 'Berlin in this world', 'shot')}<h2>${E(w.title)}</h2></div>
  <p class="lead">${E(D.lead)}</p>
  <div class="row"><button class="primary" data-chapter="0">Start reading</button><button data-act="doc">Documentary tour</button><button data-act="intro">Replay intro</button></div>`;
}
const VERDICT = {worse: ['gone', 'Worse than our world'], better: ['survived', 'Better than our world'], mixed: ['replaced', 'Mixed']};
const CONF = ['Highly plausible', 'Plausible', 'Speculative', 'Highly speculative'];
const REGIONS = [['Europe', [-12, 35, 45, 62]], ['Africa', [-20, -36, 55, 37]], ['Middle East', [24, 12, 62, 43]]];
function borders() {
  return `<h3>Borders: ours and theirs</h3><div class="row chips">${REGIONS.map((r, i) => `<button data-region="${i}" class="${i ? '' : 'on'}">${r[0]}</button>`).join('')}</div>
  <div class="maps"><figure><canvas data-map="real" width="560" height="440"></canvas><figcaption>Our 2026</figcaption></figure><figure><canvas data-map="alt" width="560" height="440"></canvas><figcaption>Their 2026</figcaption></figure></div>
  <p class="small mut">Their borders are drawn from today's country outlines, so they are approximate. Grey countries are not part of a redrawn power.</p>`;
}
/* maps keep the true proportions of each region */
function drawMaps(w, i = 0) {
  const [, b] = REGIONS[i], width = 560, height = Math.round(width * (b[3] - b[1]) / (b[2] - b[0]) / Math.cos((b[1] + b[3]) * Math.PI / 360));
  document.querySelectorAll('canvas[data-map]').forEach(c => { c.width = width; c.height = height; Globe.flat(c, c.dataset.map === 'alt' ? w.polities : [], b); });
  document.querySelectorAll('[data-region]').forEach(x => x.classList.toggle('on', +x.dataset.region === i));
}
function impact(D) {
  if (!D.impact) return '';
  return `<h3>What changed, and who pays</h3><p class="mut">Each case starts from something that really happened or was really planned. The pictures are AI-generated illustrations of an imagined world, not historical photographs.</p>
  ${D.impact.map(([group, items]) => `<h4 class="group">${E(group)}</h4>${items.map(x => `<details class="impact"><summary>
    <figure>${pic(D, x[0], x[1])}<figcaption>AI-generated illustration, imagined</figcaption></figure>
    <span class="tag ${VERDICT[x[2]][0]}">${VERDICT[x[2]][1]}</span> <span class="tag c${x[3]}">${CONF[x[3]]}</span>
    <h5>${E(x[1])}</h5></summary><p><b>In this world:</b> ${E(x[5])}</p><p><b>Real history:</b> ${E(x[4])}</p></details>`).join('')}`).join('')}`;
}
function sections(w, D) {
  return `${borders()}${impact(D)}<h3>The world in ${D.chapters.length} chapters</h3>
  <div class="tiles">${D.chapters.map((c, i) => tile(D, c[1], `data-chapter="${i}"`, c[0], `Chapter ${i + 1}`)).join('')}</div>
  <h3>The powers</h3><div class="tiles">${Object.entries(D.blocs).map(([n, b]) => tile(D, blocImg(w, D, n) || 'place-berlin', `data-bloc="${E(n)}"`, n, b[0])).join('')}</div>
  <h3>Daily life</h3>${D.daily.map(d => `<article class="feature">${pic(D, d[1], d[0])}<h4>${E(d[0])}</h4><p>${E(d[2])}</p></article>`).join('')}
  <h3>Four people of 2026</h3>${D.people.map(p => `<article class="who">${pic(D, p[2], p[0], 'face')}<div><b>${E(p[0])}</b><small>${E(p[1])}</small><p>${E(p[3])}</p></div></article>`).join('')}`;
}
function chapter(w, i) {
  const D = of(w), c = D.chapters[i];
  return `<button data-tab="overview">Back to the world</button><div class="hero">${pic(D, c[1], c[0], 'shot')}<h2>${E(c[0])}</h2></div>
  <div class="read">${c[2].map((p, k) => D.questions?.[i]?.[k] ? `<details class="q" ${k ? '' : 'open'}><summary>${E(D.questions[i][k])}</summary><p>${E(p)}</p></details>` : `<p>${E(p)}</p>`).join('')}</div>
  <div class="row">${i ? `<button data-chapter="${i - 1}">Previous chapter</button>` : ''}${i < D.chapters.length - 1 ? `<button class="primary" data-chapter="${i + 1}">Next: ${E(D.chapters[i + 1][0])}</button>` : '<button class="primary" data-tab="places">Visit the places</button>'}</div>`;
}
function bloc(w, name) {
  const D = of(w), b = D.blocs[name], members = w.polities.find(p => p.name === name)?.countries || [], img = blocImg(w, D, name);
  return `<button data-tab="overview">Back to the world</button>${img ? pic(D, img, name) : ''}<h2>${E(name)}</h2><p>${E(b[4])}</p>
  <div class="stats">${[['Capital', b[0]], ['Government', b[1]], ['Currency', b[2]], ['Languages', b[3]]].map(s => `<div><small>${s[0]}</small><b>${E(s[1])}</b></div>`).join('')}</div>
  <h3>Territory on today's map</h3><p class="mut">${members.map(E).join(', ')}</p>`;
}
function places(w, seen) {
  const D = of(w);
  return `<h2>Places to discover</h2><p class="mut">${seen.length} of ${w.spots.length} opened. Open them all to unlock more artifacts.</p>
  <div class="tiles">${w.spots.map((s, i) => tile(D, 'place-' + slug(s[0]), `data-spot="${i}"`, s[0] + (seen.includes(i) ? ' ✓' : ''), s[3])).join('')}</div>`;
}
function place(w, i, conf) {
  const D = of(w), s = w.spots[i], p = D.places[s[0]], c = Math.max(0, Math.min(3, s[5] | 0));
  return `<button data-tab="places">Back to places</button><div class="hero">${pic(D, 'place-' + slug(s[0]), s[0], 'shot')}<h2>${E(s[0])}</h2></div>
  <p class="lead">${E(p[0])}</p>
  <div class="stats">${p[1].map(f => `<div><small>${E(f[0])}</small><b>${E(f[1])}</b></div>`).join('')}</div>
  <div class="read"><p>${E(s[4])}</p><p>${E(p[2])}</p><h3>Living here</h3><p>${E(p[3])}</p><h3>A day in ${E(s[0])}</h3><p>${E(p[4])}</p><blockquote>${E(p[5])}</blockquote></div>
  <h3>Why is it like this?</h3><span class="tag c${c}">${conf[c]}</span><ol class="why">${s[6].map(x => `<li>${E(x)}</li>`).join('')}</ol>
  <div class="row"><button data-say="${i}">Read aloud</button><button data-challenge="${i}">Challenge this</button>${i < w.spots.length - 1 ? `<button class="primary" data-spot="${i + 1}">Next place</button>` : ''}</div>`;
}
const artifact = (w, i) => of(w) ? pic(of(w), of(w).artifacts[i], w.artifacts[i][1], 'shot') + `<span class="cap">${E(w.artifacts[i][1])}</span>` : null;
const still = (w, city) => of(w) ? src(of(w), 'place-' + slug(city)) : null;
/* consequences for worlds without their own pictures */
function cases(w) {
  return w.impact ? `<h3>What changed, and who pays</h3><p class="mut">Each case starts from something real and says what is imagined.</p>
  ${w.impact.map(x => `<details class="impact"><summary><span class="tag ${VERDICT[x[1]][0]}">${VERDICT[x[1]][1]}</span> <span class="tag c${x[2]}">${CONF[x[2]]}</span>
  <h5>${E(x[0])}</h5></summary><p><b>In this world:</b> ${E(x[4])}</p><p><b>Real history:</b> ${E(x[3])}</p></details>`).join('')}` : '';
}
return {of, drawMaps, borders, cases, top, sections, chapter, bloc, places, place, artifact, still};
})();
