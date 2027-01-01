/* Mystery Maps: draws each map as sharp SVG from world.js and maps.js, animates it, and runs the quiz. */
(() => {
const NS = 'http://www.w3.org/2000/svg', W = window.WORLD, ROUND = 10, ACCENT = '#ffc233';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (name, attrs = {}, parent) => { const n = document.createElementNS(NS, name); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.append(n); return n; };

/* same Natural Earth projection the outlines were built with */
const K = W.w / (2 * 0.8707 * Math.PI), RAD = Math.PI / 180;
function project([lat, lon]) {
  const l = lon * RAD, p = lat * RAD, p2 = p * p, p4 = p2 * p2;
  return [W.w / 2 + l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))) * K,
    W.h / 2 - p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))) * K];
}
/* split a route where it crosses the date line, then draw it as a smooth curve */
function pieces(points) {
  const out = [[]];
  points.forEach((pt, i) => {
    const prev = points[i - 1];
    if (prev && Math.abs(pt[1] - prev[1]) > 180) {
      const edge = prev[1] > 0 ? 180 : -180, other = pt[1] + (prev[1] > 0 ? 360 : -360), f = (edge - prev[1]) / (other - prev[1]), lat = prev[0] + (pt[0] - prev[0]) * f;
      out[out.length - 1].push([lat, edge]); out.push([[lat, -edge]]);
    }
    out[out.length - 1].push(pt);
  });
  return out.filter(p => p.length > 1);
}
function curve(points) {
  const p = points.map(project);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}
function greatCircle([a, b], steps = 40) {
  const v = ([lat, lon]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const p = v(a), q = v(b), angle = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
  return Array.from({length: steps + 1}, (_, i) => {
    const t = i / steps, s = Math.sin((1 - t) * angle) / Math.sin(angle), u = Math.sin(t * angle) / Math.sin(angle);
    const x = s * p[0] + u * q[0], y = s * p[1] + u * q[1], z = s * p[2] + u * q[2];
    return [Math.asin(z) / RAD, Math.atan2(y, x) / RAD];
  });
}

let svg, base, art, over, map, view, uid = 0, terrain, outline = W.paths, hdAsked = false;
/* sharper picture and finer borders, fetched only when the screen or the zoom can show them */
function sharpen() {
  if (terrain && !terrain.dataset.sharp) { terrain.dataset.sharp = '1'; const big = new Image(); big.onload = () => terrain.setAttribute('href', big.src); big.src = '/assets/maps/earth-4k.jpg'; }
  if (outline !== W.paths) return;
  if (window.WORLD_HD) return swapOutlines();
  if (hdAsked) return; hdAsked = true;
  const tag = document.createElement('script'); tag.src = '/assets/maps/world-hd.js'; tag.onload = swapOutlines; document.head.append(tag);
}
function swapOutlines() {
  outline = {...W.paths, ...window.WORLD_HD.paths};
  document.querySelectorAll('.mm-svg [data-name]').forEach(p => { if (outline[p.dataset.name]) p.setAttribute('d', outline[p.dataset.name]); });
}
/* survey data for a map is fetched the first time it is needed */
const LAYERS = {}, pending = {};
function need(m) {
  return Promise.all(m.layers.filter(l => l.file).map(l => pending[l.file] || (pending[l.file] = fetch(`/assets/maps/layers/${l.file}.json`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => { LAYERS[l.file] = d; if (l.type === 'mask') new Image().src = `/assets/maps/layers/${l.file}.png`; })
    .catch(() => { delete pending[l.file]; }))));
}
function build(host) {
  svg = el('svg', {viewBox: `0 0 ${W.w} ${W.h}`, role: 'img', 'aria-label': 'Mystery world map', class: 'mm-svg'});
  const defs = el('defs', {}, svg);
  defs.innerHTML = '<radialGradient id="mm-sea" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#12284a"/><stop offset="1" stop-color="#070f22"/></radialGradient><filter id="mm-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  el('rect', {x: -500, y: -300, width: W.w + 1000, height: W.h + 600, fill: 'url(#mm-sea)'}, svg);
  terrain = el('image', {href: '/assets/maps/earth-2k.jpg', x: 0, y: 0, width: W.w, height: W.h, preserveAspectRatio: 'none'}, svg);
  const grid = el('g', {class: 'mm-grid'}, svg);
  for (let lat = -60; lat <= 60; lat += 30) el('path', {d: curve(Array.from({length: 37}, (_, i) => [lat, -180 + i * 10]))}, grid);
  for (let lon = -150; lon <= 150; lon += 30) el('path', {d: curve(Array.from({length: 19}, (_, i) => [-90 + i * 10, lon]))}, grid);
  base = el('g', {class: 'mm-land'}, svg);
  for (const name in W.paths) el('path', {d: outline[name] || W.paths[name], 'data-name': name}, base);
  art = el('g', {class: 'mm-art'}, svg);
  over = el('g', {class: 'mm-over'}, svg);
  host.replaceChildren(svg);
  if (host.clientWidth * (window.devicePixelRatio || 1) > 1300) sharpen();
  let drag = null;
  svg.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, v: [...view]}; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', e => { if (!drag) return; const s = view[2] / svg.clientWidth; setView([drag.v[0] - (e.clientX - drag.x) * s, drag.v[1] - (e.clientY - drag.y) * s, view[2], view[3]]); });
  svg.addEventListener('pointerup', () => { drag = null; });
  svg.addEventListener('pointercancel', () => { drag = null; });
}
function setView(v) {
  const w = Math.max(90, Math.min(W.w, v[2])), h = w * W.h / W.w;
  view = [Math.max(0, Math.min(W.w - w, v[0])), Math.max(0, Math.min(W.h - h, v[1])), w, h];
  svg.setAttribute('viewBox', view.map(n => n.toFixed(1)).join(' '));
  /* keep lines, dots and words the same size on screen when zoomed */
  svg.style.setProperty('--z', (w / W.w).toFixed(3));
  if (w < W.w * 0.75) sharpen();
}
function homeView(m) {
  if (!m.view) return [0, 0, W.w, W.h];
  const [lon0, lon1, lat0, lat1] = m.view;
  const pts = [[lat0, lon0], [lat1, lon0], [lat0, lon1], [lat1, lon1], [(lat0 + lat1) / 2, lon0], [(lat0 + lat1) / 2, lon1]].map(project);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const w = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * W.w / W.h);
  return [(Math.max(...xs) + Math.min(...xs)) / 2 - w / 2, (Math.max(...ys) + Math.min(...ys)) / 2 - w * W.h / W.w / 2, w, w * W.h / W.w];
}
function zoom(f) { const w = view[2] * f, h = view[3] * f; setView([view[0] + (view[2] - w) / 2, view[1] + (view[3] - h) / 2, w, h]); if (svg.classList.contains('mm-revealed')) nameCountries(); }

const line = (d, cls, parent, extra = {}) => el('path', {d, class: cls, ...extra}, parent);
function mover(path, glyph, seconds, delay, cls, rotate = false) {
  if (calm) return;
  const id = path.id || (path.id = 'mm-p' + (++uid));
  const t = el('text', {class: cls, 'text-anchor': 'middle', 'dominant-baseline': 'central'}, over);
  t.textContent = glyph;
  const a = el('animateMotion', {dur: seconds + 's', begin: -delay + 's', repeatCount: 'indefinite', rotate: rotate ? 'auto' : '0'}, t);
  el('mpath', {href: '#' + id}, a);
}
function dot([x, y], r, cls, parent) { const c = el('circle', {cx: x.toFixed(1), cy: y.toFixed(1), class: cls}, parent); c.style.setProperty('--r', r); return c; }

const draw = {
  countries(layer) {
    const items = layer.names.map(n => ({n, c: W.centres[n], p: base.querySelector(`[data-name="${CSS.escape(n)}"]`)})).filter(x => x.p).sort((a, b) => a.c[0] - b.c[0]);
    items.forEach((x, i) => {
      const p = line(outline[x.n] || W.paths[x.n], 'mm-country', art, {'data-name': x.n});
      p.style.animationDelay = (i * Math.min(60, 1400 / items.length)) + 'ms';
      if (x.c[2]) dot([x.c[0], x.c[1]], 5, 'mm-tiny', art).style.animationDelay = p.style.animationDelay;
    });
  },
  geo(layer) {
    const data = LAYERS[layer.file];
    if (!data) return;
    /* features come grouped west to east, so each map arrives as a wave */
    const wave = (list, cls, parent = art) => (list || []).forEach((d, i) => { if (d) line(d, cls, parent).style.animationDelay = (i * 150) + 'ms'; });
    wave(data.areas, layer.solid ? 'mm-geo-area mm-solid' : 'mm-geo-area');
    wave(data.thin, 'mm-geo-thin');
    wave(data.lines, 'mm-geo-line');
    if (layer.flow) (data.lines || []).forEach((d, i) => { if (d) line(d, 'mm-geo-flow', art).style.animationDelay = -i * 0.35 + 's'; });
    wave(data.reefs, 'mm-geo-reef');
    (data.dots || []).forEach(group => {
      group.d.forEach((d, i) => { if (!d) return; const p = line(d, 'mm-geo-dots', art); p.style.setProperty('--r', group.r); p.style.animationDelay = (i * 150) + 'ms'; });
      (group.ping || []).forEach((xy, i) => dot(xy, group.r, 'mm-ring', art).style.animationDelay = (i % 12) * 0.22 + 's');
    });
    (data.labels || []).forEach(([x, y, text]) => { const t = el('text', {x, y, class: 'mm-label', 'text-anchor': x > W.w * 0.82 ? 'end' : 'start'}, over); t.textContent = text; });
  },
  mask(layer) {
    const id = 'mm-mask-' + (++uid), box = {x: 0, y: 0, width: W.w, height: W.h};
    const m = el('mask', {id, maskUnits: 'userSpaceOnUse', ...box}, art);
    el('image', {href: `/assets/maps/layers/${layer.file}.png`, preserveAspectRatio: 'none', ...box}, m);
    el('rect', {class: 'mm-geo-mask', mask: `url(#${id})`, ...box}, art);
  },
  dots(layer) {
    layer.points.forEach((pt, i) => {
      const xy = project(pt);
      if (layer.pulse) dot(xy, layer.size || 4, 'mm-ring', art).style.animationDelay = (i % 12) * 0.22 + 's';
      const d = dot(xy, layer.size || 4, 'mm-dot', art); d.style.animationDelay = (i * 25) + 'ms';
      if (layer.label?.[i]) { const t = el('text', {x: xy[0], y: xy[1], class: 'mm-label', 'text-anchor': xy[0] > W.w * 0.82 ? 'end' : 'start'}, over); t.textContent = layer.label[i]; }
    });
  },
  flow(layer) {
    let n = 0;
    layer.lines.forEach(points => pieces(points).forEach(part => {
      const d = curve(part), colour = layer.colour ? {style: `--line:${layer.colour}`} : {};
      const w = {'stroke-width': layer.width || 2};
      if (layer.ridge) { line(d, 'mm-ridge', art, colour); line(d, 'mm-crest', art, colour); return; }
      const under = line(d, 'mm-route', art, {...colour, ...w, pathLength: 1});
      under.style.animationDelay = (n * 60) + 'ms';
      if (!layer.still) {
        const f = line(d, layer.pulses ? 'mm-pulse' : layer.dashed ? 'mm-dashes' : 'mm-flow', art, {...colour, ...w});
        f.style.animationDelay = -(n % 7) * 0.4 + 's';
        if (layer.movers) mover(f, layer.movers, 9 + (n % 5) * 2, n * 1.3, 'mm-mover');
        if (layer.swirl) mover(f, '🌀', 7 + (n % 4), n * 1.1, 'mm-mover mm-late');
      }
      n++;
    }));
  },
  arcs(layer) {
    layer.pairs.forEach((pair, i) => pieces(greatCircle(pair)).forEach(part => {
      const p = line(curve(part), 'mm-arc', art, {pathLength: 1});
      p.style.animationDelay = (i * 45) + 'ms';
      mover(p, '●', 6 + (i % 5), i * 0.7, 'mm-mover mm-small');
    }));
    const seen = new Set();
    layer.pairs.flat().forEach(pt => { const k = pt.join(); if (!seen.has(k)) { seen.add(k); dot(project(pt), 2.6, 'mm-dot', art); } });
  },
  winds() {
    [[75, -1], [45, 1], [15, -1], [-15, -1], [-45, 1], [-75, -1]].forEach(([lat, dir], band) => {
      for (let k = 0; k < 6; k++) {
        const start = -175 + k * 60 + (band % 2) * 20, tilt = Math.abs(lat) < 30 ? (lat > 0 ? -7 : 7) : Math.abs(lat) < 60 ? (lat > 0 ? 7 : -7) : (lat > 0 ? -5 : 5);
        const a = dir > 0 ? start : Math.min(start + 40, 178), b = dir > 0 ? Math.min(start + 40, 178) : start;
        const p = line(curve([[lat - tilt / 2, a], [lat, (a + b) / 2], [lat + tilt / 2, b]]), 'mm-flow mm-wind', art, {'stroke-width': 2});
        const tip = project([lat + tilt / 2, b]), from = project([lat, (a + b) / 2]), ang = Math.atan2(tip[1] - from[1], tip[0] - from[0]) / RAD;
        el('path', {d: 'M0 0L-9 -5L-9 5Z', class: 'mm-head', transform: `translate(${tip[0].toFixed(1)} ${tip[1].toFixed(1)}) rotate(${ang.toFixed(0)})`}, art);
        p.style.animationDelay = -k * 0.3 + 's';
      }
    });
  },
  orbits() {
    [[52, 0], [52, 72], [52, 144], [52, -144], [52, -72], [82, 30], [82, -110]].forEach(([inc, shift], i) => {
      const points = Array.from({length: 121}, (_, k) => { const lon = -180 + k * 3; return [inc * Math.sin((lon + shift) * RAD), lon]; });
      const p = line(curve(points), 'mm-orbit', art, {pathLength: 1});
      p.style.animationDelay = (i * 110) + 'ms';
      mover(p, '●', 10 + i, i * 2, 'mm-mover');
    });
    for (let lon = -165; lon < 180; lon += 30) dot(project([0, lon]), 3.5, 'mm-dot', art);
  }
};

function show(m, host) {
  if (!svg || !host.contains(svg)) build(host);
  map = m; art.replaceChildren(); over.replaceChildren();
  svg.classList.remove('mm-revealed');
  svg.style.setProperty('--c', m.keepColours ? '#4aa8ff' : ACCENT);
  setView(homeView(m));
  if (m.equator) line(curve(Array.from({length: 37}, (_, i) => [0, -180 + i * 10])), 'mm-equator', art);
  m.layers.forEach(l => draw[l.type](l));
}
/* after the answer: the map takes its own colour, names appear and small icons mark what it means */
function reveal() {
  svg.classList.add('mm-revealed');
  svg.style.setProperty('--c', map.colour || ACCENT);
  if (!map.icon) return nameCountries();
  const spots = [];
  map.layers.forEach(l => {
    if (l.type === 'countries') l.names.forEach(n => { const c = W.centres[n]; if (c) spots.push([c[0], c[1]]); });
    if (l.type === 'dots') l.points.forEach(p => spots.push(project(p)));
    if (l.file) spots.push(...(LAYERS[l.file]?.spots || []));
    if (l.type === 'flow') l.lines.forEach(x => spots.push(project(x[Math.floor(x.length / 2)])));
    if (l.type === 'arcs') l.pairs.slice(0, 10).forEach(x => spots.push(project(greatCircle(x, 2)[1])));
    if (l.type === 'orbits') [[30, -100], [-20, 20], [45, 90]].forEach(p => spots.push(project(p)));
    if (l.type === 'winds') [[45, -40], [15, -140], [-45, 80]].forEach(p => spots.push(project(p)));
  });
  nameCountries();
  const shown = [];
  spots.forEach(s => { if (shown.length < 14 && shown.every(t => Math.hypot(t[0] - s[0], t[1] - s[1]) > 48 * view[2] / W.w)) shown.push(s); });
  const named = map.layers.some(l => l.type === 'countries'), lift = named ? 9 * view[2] / Math.max(320, svg.clientWidth) : 0;
  if (named) shown.length = Math.min(shown.length, 7);
  /* survey maps speak for themselves: a few icons on shapes, none over thousands of dots */
  if (map.layers.some(l => l.file)) shown.length = Math.min(shown.length, ['quakes', 'airports', 'ports', 'megacities', 'corals'].includes(map.id) ? 0 : 4);
  shown.forEach((s, i) => { const t = el('text', {x: s[0], y: s[1] - lift, class: 'mm-icon', 'text-anchor': 'middle'}, over); t.textContent = map.icon; t.style.animationDelay = (i * 90) + 'ms'; });
}

/* write the names of the shaded countries, biggest first, skipping any that would overlap */
const SHORT = {'United States of America': 'United States', 'Dem. Rep. Congo': 'DR Congo', 'Central African Rep.': 'Central African Republic', 'Bosnia and Herz.': 'Bosnia', 'Dominican Rep.': 'Dominican Republic', 'Eq. Guinea': 'Equatorial Guinea', 'eSwatini': 'Eswatini', 'Macedonia': 'North Macedonia', 'Solomon Is.': 'Solomon Islands', 'St. Vin. and Gren.': 'St Vincent', 'Antigua and Barb.': 'Antigua', 'St. Kitts and Nevis': 'St Kitts', 'S. Sudan': 'South Sudan', 'Trinidad and Tobago': 'Trinidad'};
function nameCountries() {
  over.querySelectorAll('.mm-name').forEach(n => n.remove());
  const names = map.layers.filter(l => l.type === 'countries').flatMap(l => l.names).filter(n => W.centres[n] && n !== 'Antarctica');
  const unit = (view[2] / W.w) * (W.w / Math.max(320, svg.clientWidth));
  const taken = [];
  const size = n => { const b = art.querySelector(`[data-name="${CSS.escape(n)}"]`)?.getBBox(); return b ? b.width * b.height : 0; };
  names.map(n => [n, size(n)]).sort((a, b) => b[1] - a[1]).forEach(([n]) => {
    const [x, y] = W.centres[n], text = SHORT[n] || n, w = text.length * 6.4 * unit, h = 14 * unit;
    const box = [x - w / 2, y + 2 * unit, x + w / 2, y + 2 * unit + h];
    if (x < view[0] || x > view[0] + view[2] || y < view[1] || y > view[1] + view[3]) return;
    if (taken.some(t => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) return;
    taken.push(box);
    const t = el('text', {x: x.toFixed(1), y: (y + 13 * unit).toFixed(1), class: 'mm-name', 'text-anchor': 'middle'}, over);
    t.textContent = text; t.style.fontSize = (11 * unit).toFixed(2) + 'px'; t.style.strokeWidth = (3 * unit).toFixed(2) + 'px';
  });
}

/* ---------- the quiz ---------- */
let rounds = [], at = 0, score = 0, answered = false, browsing = false;
const screens = ['startScreen', 'gameUI', 'resultScreen'];
const screen = id => { screens.forEach(s => $(s).hidden = s !== id); $('moreSection').hidden = id === 'gameUI'; };

function start() {
  window.GameEngine?.beginRound('Mystery Maps');
  const easy = shuffle(window.MAPS.filter(m => m.easy)).slice(0, 3), rest = shuffle(window.MAPS.filter(m => !easy.includes(m))).slice(0, ROUND - easy.length);
  rounds = [...easy, ...shuffle(rest)]; at = 0; score = 0; browsing = false;
  rounds.forEach(need);
  screen('gameUI'); load();
}
let turn = 0;
async function load() {
  const m = rounds[at], mine = ++turn; answered = false;
  $('revealBox').hidden = true; $('optionsGrid').replaceChildren();
  await need(m);
  if (mine !== turn) return;
  show(m, $('mapHost'));
  $('qCounter').textContent = browsing ? `${at + 1} / ${rounds.length}` : `Map ${at + 1} of ${rounds.length}`;
  $('scoreDisplay').textContent = browsing ? 'Exploring' : `Score ${score}`;
  $('prompt').hidden = false; $('prompt').textContent = 'What does this map show?'; $('prevBtn').hidden = !browsing;
  const grid = $('optionsGrid'), option = (text, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mm-option'; b.textContent = text; b.onclick = () => run(b); grid.append(b); };
  if (m.layers.some(l => l.file && !LAYERS[l.file])) {
    $('prompt').textContent = 'This map did not load. Check your connection.';
    return option('Try again', load);
  }
  if (browsing) return tell(m);
  shuffle([m.answer, ...m.decoys]).forEach(text => option(text, b => pick(b, text === m.answer)));
  $('gameUI').scrollIntoView({block: 'start'});
}
function tell(m) {
  reveal();
  const places = m.layers.filter(l => l.type === 'countries').flatMap(l => l.names);
  $('revealTitle').textContent = m.answer;
  $('revealFact').textContent = m.fact;
  $('revealList').textContent = places.length ? `${places.length} shown: ${places.slice().sort().join(', ')}` : '';
  $('revealBox').hidden = false; $('prompt').hidden = true;
  $('nextBtn').textContent = at + 1 < rounds.length ? 'Next map' : browsing ? 'Back to start' : 'See your score';
}
function pick(button, right) {
  if (answered) return; answered = true;
  if (right) score++;
  [...$('optionsGrid').children].forEach(b => {
    b.disabled = true;
    if (b.textContent === map.answer) b.classList.add('right');
  });
  if (!right) button.classList.add('wrong');
  $('scoreDisplay').textContent = `Score ${score}`;
  tell(map);
  $('revealBox').setAttribute('data-result', right ? 'right' : 'wrong');
  $('nextBtn').focus({preventScroll: true});
}
function next() {
  if (++at < rounds.length) return load();
  if (browsing) return screen('startScreen');
  window.GameEngine?.finishRound('Mystery Maps', score, rounds.length);
  screen('resultScreen');
  $('finalScore').textContent = `${score} / ${rounds.length}`;
  $('finalRating').textContent = score === rounds.length ? 'Cartographer' : score >= 7 ? 'Navigator' : score >= 4 ? 'Explorer' : 'First steps';
}
function explore() {
  rounds = window.MAPS.slice(); at = 0; browsing = true; screen('gameUI'); load(); $('gameUI').scrollIntoView({block: 'start'});
}
/* a card below the start screen opens its map with the answer showing */
function openMap(id) {
  svg = null; rounds = window.MAPS.slice(); at = rounds.findIndex(m => m.id === id); browsing = true; screen('gameUI');
  load().then(() => $('gameUI').scrollIntoView({block: 'start'}));
}
function teaser() {
  const m = window.MAPS.find(x => x.id === 'flights');
  show(m, $('teaserHost'));
}

document.querySelectorAll('[data-open]').forEach(b => { b.onclick = () => openMap(b.dataset.open); });
$('backBtn').onclick = () => { turn++; screen('startScreen'); scrollTo(0, 0); };
$('startBtn').onclick = () => { svg = null; start(); };
$('exploreBtn').onclick = () => { svg = null; explore(); };
$('nextBtn').onclick = next;
$('prevBtn').onclick = () => { if (at > 0) { at--; load(); } };
$('againBtn').onclick = () => { svg = null; start(); };
$('zoomIn').onclick = () => zoom(0.7);
$('zoomOut').onclick = () => zoom(1 / 0.7);
$('zoomReset').onclick = () => { setView(homeView(map)); if (svg.classList.contains('mm-revealed')) nameCountries(); };
$('mapCount').textContent = window.MAPS.length;
teaser();
window.MysteryMaps = {show, reveal, need, maps: window.MAPS};
})();
