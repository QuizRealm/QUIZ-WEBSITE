/* The interactive atlas: a sharp zoomable map with a drag-to-compare divider, filters, years and tappable cases. */
window.Atlas = (() => {
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VERDICT = {worse: ['#ff8f8f', 'Worse than our world'], better: ['#9be29b', 'Better than our world'], mixed: ['#ffd45c', 'Mixed']};
const CONF = ['Highly plausible', 'Plausible', 'Speculative', 'Highly speculative'];
/* where each consequence sits on the map */
const AT = {
 ww1: {'truth-border':[52.6,23.4],'truth-expulsion':[51.9,19],'truth-grain':[49.4,31.8],'truth-concert':[52.1,4.3],'truth-parade':[52.5,13.4],'truth-censor':[51.1,3.2],'truth-belgium':[50.5,5],'truth-labour':[-11.6,27.5],'truth-segregation':[-4.3,15.3],'truth-slum':[-6,18.5],'truth-france':[49.2,6],'truth-russia':[55.8,49],'truth-prosper':[51.4,8],'truth-caliph':[41,29],'truth-faiths':[33.5,36.3],'truth-church':[-2,21],'truth-vigil':[39.9,41.3],'truth-dresden':[50.9,14.2],'truth-warsaw':[52.9,20.6],'truth-india':[23,79],'truth-ruins':[50.9,4.9],'truth-wages':[49.8,9.6]},
 ww2: [['Persecution',52.2,21],['Occupation',50.4,30.5],['Occupation',32,118.8],['Geopolitics',38.9,-77],['Science',54.1,13.8]],
 cuba: [['The war',23.1,-82.4],['Poverty and hunger',55,40],['Geopolitics',-23.5,-46.6],['Politics',28.6,77.2]],
 baghdad: [['Buildings and survival',33.3,44.4],['Knowledge',39.6,66.9],['Religion',30,31.2],['Society',33.5,36.3]],
 rome: [['Politics',41.9,12.5],['Society',36.8,10.3],['Geopolitics',48.9,2.3],['Knowledge',50.1,8.7]]
};
const slug = s => String(s).toLowerCase().replace(/\s+/g, '-');
const parse = list => list.map(p => typeof p === 'string' ? (([name, color, c]) => ({name, color, countries: c.split(',')}))(p.split('|')) : p);
const miller = lat => 1.25 * Math.asinh(Math.tan(.8 * Math.max(-85, Math.min(85, lat)) * Math.PI / 180)) * 180 / Math.PI;

function cases(w) {
  const D = window.DEEP?.[w.id], out = [];
  if (D?.impact) D.impact.forEach(([cat, list]) => list.forEach(x => out.push({cat, title: x[1], verdict: x[2], conf: x[3], real: x[4], here: x[5], img: D.media + x[0] + '.jpg', at: AT.ww1[x[0]]})));
  else (w.impact || []).forEach((x, i) => { const a = AT[w.id]?.[i]; out.push({cat: a?.[0] || 'Consequences', title: x[0], verdict: x[1], conf: x[2], real: x[3], here: x[4], at: a && [a[1], a[2]]}); });
  w.spots.forEach(s => out.push({cat: 'Places', title: s[0], head: s[3], here: s[4], why: s[6], conf: s[5], at: [s[1], s[2]], img: D ? `${D.media}place-${slug(s[0])}.jpg` : null}));
  return out.filter(x => x.at);
}

let shapes = null;
function prepare() {
  if (shapes) return shapes;
  const {features} = Globe.data();
  shapes = features.filter(f => f.properties.name !== 'Antarctica').map(f => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates, path = new Path2D();
    let big = null, area = 0;
    for (const poly of polys) for (const ring of poly) {
      let prev = null, off = 0;
      const xs = [], ys = [];
      ring.forEach(([lon, lat], i) => {
        if (prev !== null && Math.abs(lon - prev) > 180) off += lon < prev ? 360 : -360;
        prev = lon; const x = lon + off, y = -miller(lat); xs.push(x); ys.push(y);
        i ? path.lineTo(x, y) : path.moveTo(x, y);
      });
      path.closePath();
      const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
      if (bw * bh > area) { area = bw * bh; big = {x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2, w: bw}; }
    }
    return {name: f.properties.name, path, label: big};
  });
  return shapes;
}
const borderCache = new Map();
function borders(polities) {
  const id = JSON.stringify(polities);
  if (borderCache.has(id)) return borderCache.get(id);
  const {topo} = Globe.data(), owner = {};
  polities.forEach(p => p.countries.forEach(c => owner[c] = p));
  const key = g => owner[g.properties.name] || g.properties.name, path = new Path2D(), faint = new Path2D();
  const add = (target, mesh) => mesh.coordinates.forEach(line => line.forEach(([lon, lat], i) =>
    target[i && Math.abs(lon - line[i - 1][0]) < 180 ? 'lineTo' : 'moveTo'](lon, -miller(lat))));
  add(path, topojson.mesh(topo, topo.objects.countries, (a, b) => a === b || key(a) !== key(b)));
  add(faint, topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b && key(a) === key(b)));
  const value = {path, faint, owner}; borderCache.set(id, value); return value;
}

function open(w, startAt) {
  if (!Globe.data().topo) return;
  const all = cases(w), cats = [...new Set(all.map(x => x.cat))], years = (window.TIMELINE?.[w.id] || []);
  const st = {k: 6, cx: w.focus[1], cy: -miller(w.focus[0]), split: .24, compare: false, cat: 'all', year: years.length - 1, sel: -1, whyN: 1, view: 'here'};
  const dlg = document.createElement('dialog'); dlg.id = 'atlas';
  dlg.innerHTML = `<canvas aria-label="Map. Drag to move, scroll or pinch to zoom, tap a country or marker."></canvas><div class="pins"></div>
  <div class="divider" role="slider" tabindex="0" aria-label="Compare borders" aria-valuemin="0" aria-valuemax="100"><span>‹ ›</span></div>
  <span class="side left">Our 2026</span><span class="side right">Their world</span>
  <header><b>${E(w.title)}</b><button data-a="compare" aria-pressed="${st.compare}">Compare</button><button data-a="close" class="primary" autofocus>Close map</button></header>
  <div class="filters">${['all', ...cats].map(c => `<button data-cat="${E(c)}" class="${c === 'all' ? 'on' : ''}">${c === 'all' ? 'Everything' : E(c)}</button>`).join('')}</div>
  <div class="eras">${years.map((t, i) => `<button data-year="${i}" class="${i === st.year ? 'on' : ''}">${E(t[0])}</button>`).join('')}</div>
  <div class="zooms"><button data-a="in" aria-label="Zoom in">+</button><button data-a="out" aria-label="Zoom out">−</button></div>
  <aside class="info"></aside>`;
  document.body.append(dlg); dlg.showModal();
  const cv = dlg.querySelector('canvas'), g = cv.getContext('2d'), pins = dlg.querySelector('.pins'), info = dlg.querySelector('.info'), divider = dlg.querySelector('.divider');
  const list = prepare();
  let W = 0, H = 0, dpr = 1, raf = 0, anim = null;
  const theirs = () => { const t = years[st.year]; return !t || t[3] === 'now' ? w.polities : t[3] === 'ours' ? [] : parse(t[3]); };
  const sx = lon => (lon - st.cx) * st.k + W / 2, sy = y => (y - st.cy) * st.k + H / 2;
  const visible = () => all.map((c, i) => [c, i]).filter(([c]) => st.cat === 'all' || c.cat === st.cat);
  const hash = n => [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  /* today's map gets a colour per country; in their world, unchanged countries fade back so the new powers stand out */
  const muted = n => `hsl(208 14% ${29 + hash(n) % 10}%)`;
  const today = n => `hsl(${[196, 210, 224, 182][hash(n) % 4]} 22% ${34 + hash(n) % 12}%)`;

  function layer(polities, x0, x1) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x0 * dpr, 0, (x1 - x0) * dpr, H * dpr); g.clip();
    const b = borders(polities);
    g.setTransform(st.k * dpr, 0, 0, st.k * dpr, (W / 2 - st.cx * st.k) * dpr, (H / 2 - st.cy * st.k) * dpr);
    for (const s of list) { g.fillStyle = b.owner[s.name]?.color || (polities.length ? muted(s.name) : today(s.name)); g.fill(s.path, 'evenodd'); }
    g.lineJoin = 'round'; g.strokeStyle = '#ffffff2e'; g.lineWidth = .7 / st.k; g.stroke(b.faint);
    g.strokeStyle = '#04101f'; g.lineWidth = 2.2 / st.k; g.stroke(b.path);
    if (st.selCountry) { const s = list.find(x => x.name === st.selCountry); if (s) { g.strokeStyle = '#fff'; g.lineWidth = 2.5 / st.k; g.stroke(s.path); } }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const taken = [];
    const write = (text, x, y, font, fill) => {
      g.font = font; const tw = g.measureText(text).width;
      const r = [x - tw / 2 - 4, y - 9, x + tw / 2 + 4, y + 9];
      if (taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) return;
      taken.push(r); g.strokeStyle = '#04101fd0'; g.lineWidth = 3.5; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y);
    };
    for (const p of polities) { const s = list.find(x => x.name === p.countries[0]); if (s?.label) write(p.name, sx(s.label.x), sy(s.label.y), '700 15px "Hanken Grotesk", sans-serif', '#fff'); }
    for (const s of list) {
      if (!s.label || s.label.w * st.k < s.name.length * 8 + 14) continue;
      write(s.name, sx(s.label.x), sy(s.label.y), '400 12px "Hanken Grotesk", sans-serif', '#dbe8f5');
    }
    g.restore();
  }
  function draw() {
    raf = 0;
    const sea = g.createLinearGradient(0, 0, 0, H * dpr); sea.addColorStop(0, '#071a31'); sea.addColorStop(.5, '#0d3157'); sea.addColorStop(1, '#071a31');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = sea; g.fillRect(0, 0, cv.width, cv.height);
    const split = st.compare ? st.split * W : 0;
    if (st.compare) layer([], 0, split);
    layer(theirs(), split, W);
    divider.hidden = !st.compare; dlg.querySelector('.side.left').hidden = dlg.querySelector('.side.right').hidden = !st.compare;
    divider.style.left = split + 'px'; divider.setAttribute('aria-valuenow', Math.round(st.split * 100));
    place();
  }
  const redraw = () => { raf ||= requestAnimationFrame(draw); };
  function place() {
    const taken = [];
    for (const el of pins.children) {
      const c = all[+el.dataset.pin];
      let x = sx(c.at[1]), y = sy(-miller(c.at[0]));
      for (let i = 1; i < 12 && taken.some(([a, b]) => Math.hypot(a - x, b - y) < 24); i++) { x += Math.cos(i * 2.4) * 11; y += Math.sin(i * 2.4) * 11; }
      taken.push([x, y]);
      el.style.transform = `translate(${x}px,${y}px)`;
      el.classList.toggle('dim', st.compare && x < st.split * W);
      el.classList.toggle('named', st.k > 34 || +el.dataset.pin === st.sel);
    }
  }
  function makePins() {
    const past = years.length && st.year !== years.length - 1;
    pins.innerHTML = (past ? [] : visible()).map(([c, i]) => `<button data-pin="${i}" class="${c.cat === 'Places' ? 'place' : ''} ${i === st.sel ? 'on' : ''}" style="--p:${c.verdict ? VERDICT[c.verdict][0] : '#8fd3ff'}" aria-label="${E(c.title)}" title="${E(c.title)}"><span>${E(c.title)}</span></button>`).join('');
    redraw();
  }
  /* leave the marker in the part of the map that no card covers */
  const clear = k => W > 820 ? [Math.min(400, W * .4) / 2 / k, 0] : [0, H * .2 / k];
  function fly(lon, lat, k) {
    const [dx, dy] = clear(k);
    const from = {cx: st.cx, cy: st.cy, k: st.k}, to = {cx: lon + dx, cy: -miller(lat) + dy, k}, t0 = performance.now();
    cancelAnimationFrame(anim);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = now => {
      const t = still ? 1 : Math.min(1, (now - t0) / 700), e = t * t * (3 - 2 * t);
      st.cx = from.cx + (to.cx - from.cx) * e; st.cy = from.cy + (to.cy - from.cy) * e; st.k = from.k * Math.pow(to.k / from.k, e);
      draw(); if (t < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function overview() {
    st.sel = -1; st.selCountry = null;
    const past = years.length && st.year !== years.length - 1;
    const v = past ? [] : visible(), count = k => v.filter(([c]) => c.verdict === k).length, t = years[st.year];
    info.innerHTML = `${t ? `<p class="year">${E(t[0])}</p><h2>${E(t[1])}</h2><p>${E(t[2])}</p>` : ''}
    <div class="score">${Object.entries(VERDICT).filter(([k]) => count(k)).map(([k, [col, n]]) => `<div style="--p:${col}"><b>${count(k)}</b>${n.replace(' than our world', '')}</div>`).join('')}</div>
    <p class="mut">${past ? 'The cases describe 2026. This year shows borders only.' : `Tap a marker or a country. ${st.compare ? 'Drag the white line to compare borders.' : ''}`}</p>
    ${v.length ? '<button class="primary" data-a="tour">Start with the first case</button>' : ''}
    <ul>${v.map(([c, i]) => `<li><button data-open="${i}"><i style="background:${c.verdict ? VERDICT[c.verdict][0] : '#8fd3ff'}"></i>${E(c.title)}<small>${E(c.cat)}</small></button></li>`).join('')}</ul>`;
    info.scrollTop = 0;
  }
  function card() {
    const c = all[st.sel], v = visible().map(x => x[1]), pos = v.indexOf(st.sel);
    info.innerHTML = `<button data-a="back">All cases</button>
    ${c.img ? `<figure><img src="${E(c.img)}" alt="${E(c.title)}" onerror="this.parentNode.remove()"><figcaption>AI-generated illustration, imagined</figcaption></figure>` : ''}
    <p class="mut">${E(c.cat)}</p><h2>${E(c.title)}</h2>
    <p>${c.verdict ? `<span class="tag" style="background:${VERDICT[c.verdict][0]}">${VERDICT[c.verdict][1]}</span> ` : ''}${c.conf != null ? `<span class="tag c${c.conf | 0}">${CONF[c.conf | 0]}</span>` : ''}</p>
    ${c.real ? `<div class="toggle"><button data-view="here" class="${st.view === 'here' ? 'on' : ''}">In this world</button><button data-view="real" class="${st.view === 'real' ? 'on' : ''}">What really happened</button></div><p class="lead">${E(st.view === 'real' ? c.real : c.here)}</p>`
      : `${c.head ? `<h4>${E(c.head)}</h4>` : ''}<p class="lead">${E(c.here)}</p>`}
    ${c.why ? `<h4>Why?</h4><ol>${c.why.slice(0, st.whyN).map(x => `<li>${E(x)}</li>`).join('')}</ol>${st.whyN < c.why.length ? '<button data-a="why">Show the next link</button>' : ''}` : ''}
    <div class="row">${pos > 0 ? `<button data-open="${v[pos - 1]}">Previous</button>` : ''}${pos < v.length - 1 ? `<button class="primary" data-open="${v[pos + 1]}">Next case</button>` : ''}</div>`;
    info.scrollTop = 0;
  }
  function openCase(i) {
    st.sel = i; st.selCountry = null; st.whyN = 1; st.view = 'here'; st.split = Math.min(st.split, .14); card(); makePins();
    const c = all[i], k = Math.max(st.k, 16);
    fly(c.at[1], c.at[0], k);
  }
  function country(name) {
    st.selCountry = name; st.sel = -1;
    const p = theirs().find(p => p.countries.includes(name));
    const near = all.map((c, i) => [c, i]).filter(([c]) => Globe.countryAt(c.at[0], c.at[1]) === name);
    info.innerHTML = `<button data-a="back">All cases</button><h2>${E(name)}</h2>
    <div class="score"><div style="--p:#8fd3ff"><b>Ours</b>An independent name on today's map</div><div style="--p:${E(p?.color || '#8fd3ff')}"><b>Theirs</b>${p ? `Part of ${E(p.name)}` : 'Borders as in our world'}</div></div>
    ${near.length ? `<ul>${near.map(([c, i]) => `<li><button data-open="${i}"><i style="background:${c.verdict ? VERDICT[c.verdict][0] : '#8fd3ff'}"></i>${E(c.title)}<small>${E(c.cat)}</small></button></li>`).join('')}</ul>` : '<p class="mut">No case is pinned inside this country.</p>'}`;
    makePins();
  }

  function zoomAt(f, x = W / 2, y = H / 2) {
    cancelAnimationFrame(anim);
    const k = Math.max(Math.max(W / 380, 1.6), Math.min(90, st.k * f)), lon = st.cx + (x - W / 2) / st.k, py = st.cy + (y - H / 2) / st.k;
    st.k = k; st.cx = lon - (x - W / 2) / k; st.cy = py - (y - H / 2) / k; redraw();
  }
  const pts = new Map(); let moved = 0, pinch = 0;
  cv.onpointerdown = e => { cancelAnimationFrame(anim); cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.offsetX, e.offsetY]); moved = pts.size > 1 ? 99 : 0; };
  cv.onpointermove = e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.offsetX - p[0], dy = e.offsetY - p[1]; pts.set(e.pointerId, [e.offsetX, e.offsetY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size > 1) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; return; }
    st.cx = Math.max(-180, Math.min(180, st.cx - dx / st.k)); st.cy = Math.max(-140, Math.min(100, st.cy - dy / st.k)); redraw();
  };
  cv.onpointerup = cv.onpointercancel = e => {
    const had = pts.delete(e.pointerId); pinch = 0;
    if (!had || moved > 6 || e.type !== 'pointerup') return;
    const x = st.cx + (e.offsetX - W / 2) / st.k, y = st.cy + (e.offsetY - H / 2) / st.k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const hit = list.find(s => g.isPointInPath(s.path, x, y, 'evenodd'));
    if (hit) country(hit.name); else overview(), makePins();
  };
  cv.onwheel = e => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1 / 1.18 : 1.18, e.offsetX, e.offsetY); };
  divider.onpointerdown = e => divider.setPointerCapture(e.pointerId);
  divider.onpointermove = e => { if (!divider.hasPointerCapture(e.pointerId)) return; st.split = Math.max(.03, Math.min(.97, (e.clientX - cv.getBoundingClientRect().left) / W)); redraw(); };
  divider.onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopPropagation(); st.split = Math.max(.03, Math.min(.97, st.split + (e.key === 'ArrowLeft' ? -.04 : .04))); redraw(); } };

  dlg.onclick = e => {
    e.stopPropagation();
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.a === 'close') return dlg.close();
    if (d.a === 'in') return zoomAt(1.5);
    if (d.a === 'out') return zoomAt(1 / 1.5);
    if (d.a === 'compare') { st.compare = !st.compare; b.setAttribute('aria-pressed', st.compare); return redraw(); }
    if (d.a === 'back') { overview(); return makePins(); }
    if (d.a === 'tour') return openCase(visible()[0][1]);
    if (d.a === 'why') { st.whyN++; return card(); }
    if (d.view) { st.view = d.view; return card(); }
    if (d.open) return openCase(+d.open);
    if (d.pin) return openCase(+d.pin);
    if (d.cat) { st.cat = d.cat; dlg.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); overview(); return makePins(); }
    if (d.year) { st.year = +d.year; dlg.querySelectorAll('[data-year]').forEach(x => x.classList.toggle('on', x === b)); overview(); return makePins(); }
  };
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(devicePixelRatio, 2); cv.width = W * dpr; cv.height = H * dpr; draw(); };
  const ro = new ResizeObserver(size); ro.observe(cv);
  dlg.onclose = () => { ro.disconnect(); cancelAnimationFrame(anim); dlg.remove(); };
  W = cv.clientWidth; H = cv.clientHeight; st.k = Math.max(W / 110, 5);
  { const [dx, dy] = clear(st.k); st.cx += dx; st.cy += dy; }
  overview(); makePins(); size();
  if (startAt != null) openCase(startAt);
}
return {open, cases, AT};
})();
