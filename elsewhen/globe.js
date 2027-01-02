/* 3D globe: paints a political map to a canvas texture, handles rotate/zoom/pick and HTML labels. */
window.Globe = (() => {
const wrap = document.getElementById('globeWrap'), cv = document.getElementById('globe'), layer = document.getElementById('labels');
const W = Math.min(window.innerWidth, window.innerHeight) < 700 ? 2048 : 4096, H = W / 2;
const tex = document.createElement('canvas'); tex.width = W; tex.height = H;
const ctx = tex.getContext('2d');
const cache = document.createElement('canvas'); cache.width = W; cache.height = H;
let cachedId = null, shown = null, sat = null;
const picture = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });
let topo, features = [], names = [], renderer, scene, camera, mesh, texture;
let relief, uniforms, clouds, arcs, arcList = [], pulses = [], rings = [], arcColor = '#8fd3ff', clock = 0;
let view = {lon: 10, lat: 25, dist: 3.4}, spin = true, marks = [], onPick = null, dirty = true, paintState = {polities: [], hi: null};
const rad = Math.PI / 180;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const base = n => `hsl(${[78, 96, 44, 128, 60][hash(n) % 5]} ${16 + hash(n) % 10}% ${34 + hash(n) % 10}%)`;

/* seeded 3D value noise, sampled on the sphere so nothing seams */
const lattice = new Float32Array(4096).map((_, i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); });
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
  const at = (a, b, c) => lattice[((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) & 4095];
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(mix(mix(at(xi, yi, zi), at(xi+1, yi, zi), u), mix(at(xi, yi+1, zi), at(xi+1, yi+1, zi), u), v),
             mix(mix(at(xi, yi, zi+1), at(xi+1, yi, zi+1), u), mix(at(xi, yi+1, zi+1), at(xi+1, yi+1, zi+1), u), v), w);
}
const fbm = (x, y, z, n) => { let t = 0, a = .5, f = 1; for (let i = 0; i < n; i++, a *= .5, f *= 2.07) t += a * noise(x * f, y * f, z * f); return t; };
function field(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) {
    const lat = (.5 - (y + .5) / h) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
    for (let x = 0; x < w; x++) {
      const lon = ((x + .5) / w) * Math.PI * 2;
      fn(d, (y * w + x) * 4, cl * Math.cos(lon), sl, cl * Math.sin(lon), x, y);
    }
  }
  g.putImageData(img, 0, 0); return c;
}
/* mountain chains as [lon,lat] lines, deserts as [lon,lat,radiusX,radiusY] */
const RANGES = [[[-150,62],[-125,52],[-112,42],[-106,33],[-100,20]],[[-75,8],[-78,-5],[-70,-18],[-70,-35],[-73,-50]],[[5,44],[10,47],[16,46]],[[-8,31],[5,35]],[[38,43],[48,41]],[[44,37],[55,28]],[[70,35],[80,32],[88,28],[97,29]],[[75,40],[90,43],[100,46]],[[58,52],[60,66]],[[36,12],[39,5],[35,-8],[29,-30]],[[140,36],[142,43]],[[146,-18],[149,-36]],[[8,61],[18,68]]];
const DESERTS = [[10,23,34,10],[45,22,13,9],[60,33,12,6],[102,42,18,6],[133,-25,17,9],[20,-23,9,8],[-110,32,10,8],[-70,-23,3,10],[64,43,12,5]];
function makeRelief() {
  const w = 2048, h = 1024, ridge = document.createElement('canvas'); ridge.width = w; ridge.height = h;
  const g = ridge.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  for (const [width, alpha] of [[46, .22], [24, .35], [9, .5]]) for (const line of RANGES) {
    g.strokeStyle = `rgba(255,255,255,${alpha})`; g.lineWidth = width; g.beginPath();
    line.forEach(([lon, lat], i) => g[i ? 'lineTo' : 'moveTo']((lon + 180) / 360 * w, (90 - lat) / 180 * h)); g.stroke();
  }
  const mask = g.getImageData(0, 0, w, h).data, height = new Float32Array(w * h);
  field(w, h, (d, i, x, y, z) => {
    const m = mask[i + 3] / 255, n = fbm(x * 22, y * 22, z * 22, 4);
    height[i / 4] = fbm(x * 7, y * 7, z * 7, 4) * .55 + m * (.06 + .5 * Math.abs(n - .47));
  });
  return field(w, h, (d, i) => {
    const p = i / 4, slope = (height[p] - (height[p - w - 1] ?? height[p])) * 900;
    d[i] = d[i+1] = d[i+2] = Math.max(30, Math.min(225, 122 + slope + (height[p] - .35) * 45)); d[i+3] = 255;
  });
}
/* real imagery: only countries that this world rules differently are tinted */
function drawSatellite(polities) {
  const owner = {};
  polities.forEach(p => p.countries.forEach(c => owner[c] = p));
  ctx.drawImage(sat, 0, 0, W, H);
  ctx.globalAlpha = .46;
  for (const f of features) if (owner[f.properties.name]) { path(f.geometry); ctx.fillStyle = owner[f.properties.name].color; ctx.fill('evenodd'); }
  ctx.globalAlpha = 1;
  const key = g => owner[g.properties.name] || g.properties.name;
  const lines = (filter, colour, width) => {
    ctx.strokeStyle = colour; ctx.lineWidth = width * W / 2048; ctx.lineJoin = 'round'; ctx.beginPath();
    for (const line of topojson.mesh(topo, topo.objects.countries, filter).coordinates) {
      let prev = null;
      for (const [lon, lat] of line) {
        const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H;
        prev === null || Math.abs(lon - prev) > 180 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        prev = lon;
      }
    }
    ctx.stroke();
  };
  lines((a, b) => a !== b && key(a) !== key(b), '#ffffff70', .6);
  lines((a, b) => a !== b && key(a) !== key(b) && !!(owner[a.properties.name] || owner[b.properties.name]), '#ffffffc0', 1);
}
/* a scenario with its own map: its states over the satellite picture */
function drawWorld(id) {
  const L = StoryMap.layer(id, 0, true), S = StoryMap.states(id), one = 360 / W;
  if (sat) ctx.drawImage(sat, 0, 0, W, H); else { ctx.fillStyle = '#10497a'; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.setTransform(W / 360, 0, 0, H / 180, W / 2, H / 2); ctx.lineJoin = ctx.lineCap = 'round';
  L.shapes.forEach((s, i) => { if (S[i].kind === 'empty') return; ctx.globalAlpha = S[i].wild ? .34 : .68; ctx.fillStyle = S[i].color; ctx.fill(s.path, 'evenodd'); });
  ctx.globalAlpha = 1; const line = (set, colour, width) => { ctx.strokeStyle = colour; ctx.lineWidth = width * one * W / 2048; for (const m of set) ctx.stroke(m.path); };
  if (StoryMap.inner(id)) line(StoryMap.layer('ours', 0, true).firm, '#ffffff55', .7);
  line(L.firm, '#04101fc0', 2.6); line(L.firm, '#fff3d6', 1.1);
  ctx.restore();
}
/* white where there is land: gives the shader exact coasts */
function landMask() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1024); g.fillStyle = '#fff'; g.beginPath();
  for (const f of features) for (const poly of (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)) for (const ring of poly) {
    let prev = null, off = 0;
    ring.forEach(([lon, lat], i) => {
      if (prev !== null && Math.abs(lon - prev) > 180) off += lon < prev ? 360 : -360;
      prev = lon; g[i ? 'lineTo' : 'moveTo']((lon + off + 180) / 360 * 2048, (90 - lat) / 180 * 1024);
    });
    g.closePath();
  }
  g.fill('evenodd');
  return c;
}
function landPath() {
  ctx.beginPath();
  for (const f of features) path(f.geometry, true);
}
function terrain() {
  ctx.save(); landPath(); ctx.clip('evenodd');
  for (const [lon, lat, rx, ry] of DESERTS) {
    const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H, R = rx / 360 * W;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#e2bd7acc'); g.addColorStop(.6, '#d9b16c77'); g.addColorStop(1, '#d9b16c00');
    ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R * 2); ctx.restore();
  }
  ctx.globalCompositeOperation = 'hard-light'; ctx.globalAlpha = .46; ctx.drawImage(relief, 0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  for (const [y0, y1] of [[0, H * .13], [H * .86, H * .8]]) {
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#eef6fbee'); g.addColorStop(1, '#eef6fb00');
    ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  }
  ctx.restore();
}

function path(geom, append) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  if (!append) ctx.beginPath();
  for (const poly of polys) for (const ring of poly) {
    let prev = null, off = 0;
    ring.forEach(([lon, lat], i) => {
      if (prev !== null && Math.abs(lon - prev) > 180) off += lon < prev ? 360 : -360;
      prev = lon;
      const x = (lon + off + 180) / 360 * W, y = (90 - lat) / 180 * H;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
  }
}

/* polities: [{name,color,countries:[]}]; countries not listed keep their own neutral colour */
function paint(polities = [], hi = null) {
  paintState = {polities, hi};
  if (!topo) return;
  /* drawing the map is the expensive part: keep it, and only lay the highlight on top */
  const own = polities.world && window.StoryMap ? polities.world : '', fresh = own && StoryMap.ready(own), id = (fresh ? own : '') + JSON.stringify(polities);
  if (own && !fresh) StoryMap.need(own).then(() => { if (paintState.polities === polities) paint(polities, paintState.hi); }).catch(e => console.error('map', e));
  if (id !== cachedId) { if (fresh) drawWorld(own); else drawMap(polities); cache.getContext('2d').drawImage(tex, 0, 0); cachedId = id; }
  else if (hi === shown) return;
  else ctx.drawImage(cache, 0, 0);
  shown = hi;
  if (hi) for (const f of features) if (f.properties.name === hi) { path(f.geometry); ctx.fillStyle = '#ffffff77'; ctx.fill('evenodd'); ctx.strokeStyle = '#fff'; ctx.lineWidth = W / 700; ctx.stroke(); }
  texture.needsUpdate = true; dirty = true;
}
function drawMap(polities) {
  if (sat) return drawSatellite(polities);
  const owner = {};
  polities.forEach(p => p.countries.forEach(c => owner[c] = p));
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#0b2a4d'); sea.addColorStop(.5, '#10497a'); sea.addColorStop(1, '#0b2a4d');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#8fd3ff1c'; ctx.lineWidth = W / 2048;
  for (let i = 0; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(i * W / 12, 0); ctx.lineTo(i * W / 12, H); ctx.stroke(); }
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * H / 6); ctx.lineTo(W, i * H / 6); ctx.stroke(); }
  /* shallow water around every coast */
  landPath(); ctx.lineJoin = 'round';
  for (const [width, colour] of [[18, '#3f9ccc18'], [10, '#5bbbe028'], [4, '#8fe0f055']]) { ctx.lineWidth = width * W / 2048; ctx.strokeStyle = colour; ctx.stroke(); }
  for (const f of features) {
    const n = f.properties.name;
    path(f.geometry);
    ctx.fillStyle = n === 'Antarctica' ? '#c9dbe8' : owner[n] ? owner[n].color : base(n);
    ctx.fill('evenodd');
  }
  terrain();
  const key = g => owner[g.properties.name] || g.properties.name;
  const border = topojson.mesh(topo, topo.objects.countries, (a, b) => a === b || key(a) !== key(b));
  ctx.strokeStyle = '#06182bd0'; ctx.lineWidth = W / 2048 * 1.5; ctx.beginPath();
  for (const line of border.coordinates) {
    let prev = null;
    for (const [lon, lat] of line) {
      const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H;
      prev === null || Math.abs(lon - prev) > 180 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      prev = lon;
    }
  }
  ctx.stroke();
}

const vec = (lat, lon, r = 1) => new THREE.Vector3(r * Math.cos(lat * rad) * Math.cos(lon * rad), r * Math.sin(lat * rad), -r * Math.cos(lat * rad) * Math.sin(lon * rad));

function inRing(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function countryAt(lat, lon) {
  for (const f of features) {
    const g = f.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const p of polys) if (inRing(lon, lat, p[0]) && !p.slice(1).some(h => inRing(lon, lat, h))) return f.properties.name;
  }
  return null;
}
/* centre of the largest landmass */
function centre(name) {
  const f = features.find(f => f.properties.name === name);
  if (!f) return null;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const ring = polys.map(p => p[0]).sort((a, b) => b.length - a.length)[0];
  const v = new THREE.Vector3();
  ring.forEach(([lon, lat]) => v.add(vec(lat, lon)));
  v.normalize();
  return [Math.asin(v.y) / rad, Math.atan2(-v.z, v.x) / rad];
}

let flight = null, vel = [0, 0], last = 0, frameInset = null, target = null, readAt = 0, onHover = null, onTouch = null;
const sats = [];
function fly(lat, lon, dist) {
  spin = false; vel = [0, 0];
  const d = ((lon - view.lon) % 360 + 540) % 360 - 180;
  const to = {lat: Math.max(-70, Math.min(70, lat)), lon: view.lon + d, dist: dist || view.dist};
  if (still) { Object.assign(view, to); flight = null; dirty = true; return; }
  /* long hops pull back a little on the way */
  const lift = Math.min(1.1, Math.hypot(d, to.lat - view.lat) / 110);
  flight = {from: {...view}, to, t0: performance.now(), ms: 900, lift};
}
const zoom = f => { flight = null; view.dist = Math.max(1.45, Math.min(6, view.dist * f)); dirty = true; };

function setMarks(list) {
  layer.textContent = '';
  marks = list.map(m => {
    const el = document.createElement(m.onClick ? 'button' : 'span');
    el.className = 'lab' + (m.seen ? ' seen' : '') + (m.cls ? ' ' + m.cls : ''); el.textContent = m.text;
    if (m.img) { const i = new Image(); i.src = m.img; i.alt = ''; i.onerror = () => i.remove(); el.prepend(i); el.setAttribute('aria-label', m.text); }
    if (m.onClick) el.onclick = m.onClick;
    if (m.onClick && m.seen === undefined && !m.cls) el.classList.add('bloc');
    if (!m.onClick && !m.cls) el.classList.add('name');
    layer.append(el);
    return {el, p: vec(m.lat, m.lon, 1.005)};
  });
  dirty = true;
}

/* "their world" appears only inside circles; each right answer adds one */
const SPOTS = 24, under = document.createElement('canvas');
let underTex, used = 0, growing = [], waveEnd = null;
function snapshot() { under.getContext('2d').drawImage(tex, 0, 0, under.width, under.height); underTex.needsUpdate = true; }
function solid() {
  if (!uniforms) return;
  uniforms.split.value = 0; uniforms.front.value.w = -1; growing = []; used = 0; waveEnd = null;
  uniforms.spots.value.forEach(v => v.w = -1); dirty = true;
}
function compare(below, above) { if (!uniforms) return; solid(); paint(below); snapshot(); paint(above); uniforms.split.value = 1; dirty = true; }
function reveal(lat, lon, radius, ms = 1000) {
  if (!uniforms || uniforms.split.value < .5) return;
  const spot = uniforms.spots.value[used++ % SPOTS], at = vec(lat, lon);
  spot.set(at.x, at.y, at.z, still || !ms ? radius : .001);
  if (!still && ms) growing.push({spot, at, radius, ms, t0: performance.now()});
  dirty = true;
}
/* a front that sweeps the new borders across the whole planet */
function wave(polities, lat, lon, ms = 1600) {
  if (!uniforms) return paint(polities);
  solid(); snapshot(); paint(polities);
  if (still) return;
  uniforms.split.value = 1; reveal(lat, lon, 3.2, ms); waveEnd = performance.now() + ms;
}
function stepReveals(now) {
  if (!uniforms) return;
  uniforms.front.value.w = -1;
  for (const g of growing) {
    const t = Math.min(1, (now - g.t0) / g.ms), e = 1 - Math.pow(1 - t, 3);
    g.spot.w = Math.max(.001, g.radius * e);
    if (t < 1) uniforms.front.value.set(g.at.x, g.at.y, g.at.z, g.spot.w);
    dirty = true;
  }
  growing = growing.filter(g => now - g.t0 < g.ms);
  if (waveEnd && now > waveEnd) solid();
}

function setArcs(points, color) {
  arcList = points; arcColor = color || arcColor;
  if (!arcs) return;
  arcs.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); arcs.clear(); pulses = []; rings = [];
  points.forEach(([lat, lon], i) => {
    const up = vec(lat, lon), height = .075;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.0015, .007, height, 8, 1, true), new THREE.MeshBasicMaterial({color: arcColor, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending}));
    beam.position.copy(up).multiplyScalar(1 + height / 2); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); arcs.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.012, .016, 24), new THREE.MeshBasicMaterial({color: arcColor, transparent: true, side: THREE.DoubleSide, depthWrite: false}));
    ring.position.copy(up).multiplyScalar(1.006); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up); arcs.add(ring); rings.push({ring, offset: i * .13});
  });
  for (let i = 1; i < points.length; i++) {
    const a = vec(points[0][0], points[0][1]), b = vec(points[i][0], points[i][1]), angle = a.angleTo(b);
    if (angle < .06) continue;
    const pts = [];
    for (let k = 0; k <= 60; k++) { const t = k / 60; pts.push(a.clone().lerp(b, t).normalize().multiplyScalar(1.006 + Math.sin(Math.PI * t) * angle * .11)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    arcs.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, .0024, 5), new THREE.MeshBasicMaterial({color: arcColor, transparent: true, opacity: .6})));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), new THREE.MeshBasicMaterial({color: '#fff'}));
    arcs.add(dot); pulses.push({curve, dot, offset: i * .21});
  }
  dirty = true;
}

const isSpot = el => el.tagName === 'BUTTON' && !el.classList.contains('bloc');
/* game beacons first, then the names of powers, then places */
const rank = el => el.classList.contains('now') ? -1 : el.classList.contains('beacon') || el.classList.contains('teaser') ? 0 : isSpot(el) ? 2 : 1;
function frame(now = 0) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  /* nothing to draw while another screen covers the globe */
  if (document.body.classList.contains('story') || document.querySelector('#atlas[open],#trailer[open],#cinema')) return;
  if (flight) {
    const t = Math.min(1, (now - flight.t0) / flight.ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, {from, to} = flight;
    view.lat = from.lat + (to.lat - from.lat) * e; view.lon = from.lon + (to.lon - from.lon) * e;
    view.dist = from.dist + (to.dist - from.dist) * e + Math.sin(Math.PI * t) * flight.lift;
    if (t === 1) flight = null;
    dirty = true;
  } else if (Math.abs(vel[0]) + Math.abs(vel[1]) > .6) {
    view.lon += vel[0] * dt; view.lat = Math.max(-80, Math.min(80, view.lat + vel[1] * dt));
    const k = Math.exp(-5 * dt); vel = [vel[0] * k, vel[1] * k]; dirty = true;
  } else if (spin && !still) { view.lon += 3 * dt; dirty = true; }
  stepReveals(now);
  if (!still) {
    uniforms.time.value = now / 1000;
    for (const s of sats) { const a = now / 1000 * s.speed; s.sat.position.set(Math.cos(a) * s.radius, 0, Math.sin(a) * s.radius); s.sat.rotation.y = -a; }
  }
  if (now - readAt > 150) { readAt = now; readout(); }
  if (!still) {
    clock += .0035; clouds.rotation.y += .00012;
    for (const p of pulses) p.dot.position.copy(p.curve.getPoint((clock + p.offset) % 1));
    for (const r of rings) { const t = (clock * 3 + r.offset) % 1; r.ring.scale.setScalar(.6 + t * 2.4); r.ring.material.opacity = 1 - t; }
    if (!dirty) { renderer.render(scene, camera); return; }
  }
  if (!dirty) return;
  dirty = false;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (cv.width !== Math.round(w * renderer.getPixelRatio()) || cv.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
  camera.aspect = w / h;
  /* keep the globe centred in whatever part of the screen no card covers */
  const wide = window.innerWidth > 820;
  let insetX = wide ? document.getElementById('panel').offsetWidth + 12 : 0, insetY = 0;
  if (frameInset?.isConnected) { insetX = wide ? frameInset.offsetWidth + 20 : 0; insetY = wide ? 0 : frameInset.offsetHeight - 40; }
  const freeW = w - insetX, freeH = h - insetY;
  const fit = Math.max(1, h / Math.max(freeH, h * .35), freeW < h ? h / Math.max(freeW, h * .6) : 1);
  camera.position.copy(vec(view.lat, view.lon, view.dist * Math.min(fit, 2.1)));
  if (insetX || insetY) camera.setViewOffset(w, h, insetX / 2, insetY / 2, w, h); else camera.clearViewOffset();
  camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  /* the sun sits over the viewer's left shoulder, so there is always a dusk edge with city lights */
  uniforms.sun.value.set(-.78, .42, .5).normalize().applyQuaternion(camera.quaternion);
  clouds.material.opacity = Math.max(0, Math.min(.38, (view.dist - 1.9) * .28));
  if (still) for (const p of pulses) p.dot.position.copy(p.curve.getPoint(.6));
  renderer.render(scene, camera);
  placeTarget(w, h);
  const dir = camera.position.clone().normalize(), limit = 1 / camera.position.length(), taken = [];
  const hits = r => taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
  /* hotspots are placed first and nudged apart; country-bloc names give way */
  for (const m of [...marks].sort((a, b) => rank(a.el) - rank(b.el))) {
    const visible = m.p.clone().normalize().dot(dir) > limit + .05;
    m.el.style.display = visible ? '' : 'none';
    if (!visible) continue;
    const s = m.p.clone().project(camera), x = (s.x + 1) / 2 * w, y = (1 - s.y) / 2 * h;
    m.el.classList.remove('dot');
    /* names stay clear of the card beside or below the globe */
    if (x > w - insetX - 24 || (!isSpot(m.el) && (x > w - insetX - m.el.offsetWidth / 2 - 4 || y > h - insetY - 40 && insetY))) { m.el.style.display = 'none'; continue; }
    const tease = m.el.classList.contains('teaser'), spot = isSpot(m.el), mw = m.el.offsetWidth, mh = m.el.offsetHeight, left = spot && !tease ? x - 11 : x - mw / 2;
    let rect = null, dy = 0;
    for (dy of tease ? [0] : spot ? [0, 32, -32, 64, -64] : [0, 20, -20]) {
      const r = [left, y + dy - mh / 2, left + mw, y + dy + mh / 2];
      if (!hits(r)) { rect = r; break; }
    }
    /* no room: names disappear, hotspots shrink to a tappable dot */
    if (!rect) { if (!spot) { m.el.style.display = 'none'; continue; } dy = 0; m.el.classList.add('dot'); rect = [x - 11, y - 11, x + 11, y + 11]; }
    taken.push(rect);
    m.el.style.left = x + 'px';
    m.el.style.top = y + dy + 'px';
  }
}

/* live readouts and the target lock */
const fmt = (lat, lon) => `${Math.abs(lat).toFixed(2)}°${lat < 0 ? 'S' : 'N'}  ${Math.abs(((lon + 540) % 360) - 180).toFixed(2)}°${((lon + 540) % 360) - 180 < 0 ? 'W' : 'E'}`;
function readout() {
  const el = document.getElementById('intel'); if (!el) return;
  el.textContent = `SIMULATED FEED   ${fmt(view.lat, view.lon)}   ALT ${Math.round((view.dist - 1) * 6371).toLocaleString('en-GB')} KM`;
}
function lock(lat, lon, label) {
  unlock();
  const el = document.createElement('div'); el.className = 'reticle';
  el.innerHTML = '<i></i><i></i><i></i><b></b><small></small>';
  el.querySelector('b').textContent = label; el.querySelector('small').textContent = 'TARGET LOCK  ' + fmt(lat, lon);
  wrap.append(el); target = {el, p: vec(lat, lon, 1.006)}; dirty = true;
}
function unlock() { target?.el.remove(); target = null; }
function placeTarget(w, h) {
  if (!target) return;
  const seen = target.p.clone().normalize().dot(camera.position.clone().normalize()) > 1 / camera.position.length();
  target.el.style.display = seen ? '' : 'none';
  const s = target.p.clone().project(camera);
  target.el.style.transform = `translate(${(s.x + 1) / 2 * w}px,${(1 - s.y) / 2 * h}px)`;
}
function locate(e) {
  const r = cv.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
  const hit = ray.intersectObject(mesh)[0]; if (!hit) return null;
  const p = hit.point.normalize(), lat = Math.asin(p.y) / rad, lon = Math.atan2(-p.z, p.x) / rad;
  return {lat, lon, x: e.clientX - r.left, y: e.clientY - r.top};
}
let hoverAt = 0;
function hover(e) {
  const tag = document.getElementById('cursorTag'); if (!tag || e.pointerType !== 'mouse') return;
  if (e.buttons) { tag.hidden = true; return; }
  if (e.timeStamp - hoverAt < 70) return; hoverAt = e.timeStamp;
  const at = locate(e), name = at && (onHover ? onHover(at.lat, at.lon) : countryAt(at.lat, at.lon));
  tag.hidden = !name; if (!name) return;
  tag.textContent = `${name.toUpperCase()}   ${fmt(at.lat, at.lon)}`;
  tag.style.transform = `translate(${at.x + 16}px,${at.y + 16}px)`;
}

function controls() {
  const pts = new Map(); let moved = 0, pinch = 0, moveAt = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = pts.size > 1 ? 99 : 0; flight = null; vel = [0, 0]; spin = false; });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1];
    pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size > 1) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoom(pinch / d);
      pinch = d; return;
    }
    /* degrees per pixel that keep the ground under the finger */
    const k = 2 * Math.tan(19 * rad) * (camera.position.length() - 1) / wrap.clientHeight / rad;
    view.lon -= dx * k; view.lat = Math.max(-80, Math.min(80, view.lat + dy * k)); dirty = true;
    const gap = Math.max(8, e.timeStamp - moveAt) / 1000; moveAt = e.timeStamp;
    vel = [Math.max(-140, Math.min(140, -dx * k / gap)), Math.max(-90, Math.min(90, dy * k / gap))];
  });
  const up = e => {
    const had = pts.delete(e.pointerId); pinch = 0; onTouch?.();
    if (e.timeStamp - moveAt > 80 || still || moved <= 6) vel = [0, 0];
    if (!had || moved > 6 || e.type !== 'pointerup' || !onPick) return;
    const r = cv.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
    const hit = ray.intersectObject(mesh)[0]; if (!hit) return;
    const p = hit.point.normalize(), lat = Math.asin(p.y) / rad, lon = Math.atan2(-p.z, p.x) / rad;
    onPick(countryAt(lat, lon), lat, lon);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointermove', hover); cv.addEventListener('pointerleave', () => { const t = document.getElementById('cursorTag'); if (t) t.hidden = true; });
  cv.addEventListener('wheel', e => { e.preventDefault(); spin = false; zoom(e.deltaY > 0 ? 1.1 : .9); }, {passive: false});
}

function cityLights() {
  const c = document.createElement('canvas'), w = 2048, h = 1024; c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  let seed = 9; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hubs = [[-74,40],[-87,42],[-118,34],[-99,19],[-46,-23],[-58,-34],[0,51],[2,49],[13,52],[12,42],[-3,40],[37,56],[30,50],[29,41],[31,30],[36,33],[3,6],[37,-1],[28,-26],[55,25],[73,19],[77,28],[90,23],[101,14],[107,-6],[121,31],[116,40],[113,23],[127,37],[139,35],[151,-34]];
  const land = (lon, lat) => { const x = (lon + 180) / 360 * w, y = (90 - lat) / 180 * h; landPath2.has(x, y) && (g.fillStyle = r() < .2 ? '#fff3cf' : '#ffb65c', g.globalAlpha = .35 + r() * .6, g.fillRect(x, y, 1 + (r() < .15), 1 + (r() < .15))); };
  /* a low resolution land mask tells us which points are on land */
  const m = document.createElement('canvas'); m.width = 720; m.height = 360; const mg = m.getContext('2d');
  for (const f of features) for (const poly of (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)) {
    mg.beginPath(); poly[0].forEach(([lon, lat], i) => mg[i ? 'lineTo' : 'moveTo']((lon + 180) * 2, (90 - lat) * 2)); mg.fill();
  }
  const px = mg.getImageData(0, 0, 720, 360).data;
  const landPath2 = {has: (x, y) => px[((y / h * 360 | 0) * 720 + (x / w * 720 | 0)) * 4 + 3] > 128};
  for (const [lon, lat] of hubs) for (let i = 0; i < 420; i++) { const d = r() ** 2 * 11, a = r() * 7; land(lon + Math.cos(a) * d, lat + Math.sin(a) * d * .7); }
  for (let i = 0; i < 9000; i++) land(r() * 360 - 180, r() * 115 - 50);
  return c;
}

async function init() {
  renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
  texture = new THREE.CanvasTexture(tex); texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  under.width = Math.min(W, 2048); under.height = under.width / 2;
  underTex = new THREE.CanvasTexture(under); underTex.anisotropy = texture.anisotropy;
  uniforms = {map: {value: texture}, lights: {value: null}, land: {value: null}, real: {value: 0}, sun: {value: new THREE.Vector3(-1, .5, .5)},
    under: {value: underTex}, split: {value: 0}, time: {value: 0}, texel: {value: new THREE.Vector2(1.4 / Math.min(W, 2048), 2.8 / Math.min(W, 2048))}, spots: {value: Array.from({length: SPOTS}, () => new THREE.Vector4(0, 1, 0, -1))}, front: {value: new THREE.Vector4(0, 1, 0, -1)}};
  mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({uniforms,
    vertexShader: 'varying vec2 u;varying vec3 n;varying vec3 p;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `uniform sampler2D map,under,lights;uniform vec3 sun;uniform float split;uniform vec4 spots[${SPOTS}],front;uniform float time,real;uniform vec2 texel;uniform sampler2D land;
    float wet(vec2 q){return 1.-texture2D(land,q).r;}varying vec2 u;varying vec3 n,p;
    void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p);
      vec3 c=texture2D(map,u).rgb;
      if(split>.5){float seen=0.;for(int i=0;i<${SPOTS};i++){if(spots[i].w>0.&&acos(clamp(dot(N,spots[i].xyz),-1.,1.))<spots[i].w)seen=1.;}
        c=mix(texture2D(under,u).rgb,c,seen);
        if(front.w>0.){float edge=1.-smoothstep(0.,.025,abs(acos(clamp(dot(N,front.xyz),-1.,1.))-front.w));c+=vec3(1.,.45,.62)*edge*1.4;}}
      float d=dot(N,sun),day=smoothstep(-.25,.45,d);
      float water=wet(u);
      c=mix(c,pow(c,vec3(.86))*1.1,real);
      vec3 col=c*mix(mix(vec3(.34,.4,.62),vec3(.2,.27,.45),real),vec3(1.14,1.1,1.04),day);
      col=mix(col,vec3(.004,.028,.07)*(.6+1.6*day),water*mix(.78,.16,real));
      vec3 glow=texture2D(lights,u).rgb;
      glow=mix(glow,max(glow-vec3(.09,.1,.16),0.)*vec3(1.9,1.55,1.05),real);
      col+=glow*(1.-day)*1.9;
      float w0=wet(u),edge=max(abs(w0-wet(u+vec2(texel.x,0.))),abs(w0-wet(u+vec2(0.,texel.y))));
      col+=vec3(.18,.82,1.)*edge*mix(1.,.42,real)*(.4+.6*(1.-day));
      float la=degrees(asin(clamp(N.y,-1.,1.))),lo=degrees(atan(-N.z,N.x));
      vec2 gr=abs(fract(vec2(lo,la)/15.-.5)-.5)*15.;
      col+=vec3(.2,.72,1.)*(1.-smoothstep(0.,.14,min(gr.x,gr.y)))*mix(.14,.08,real);
      float band=1.-smoothstep(0.,.05,abs((la+90.)/180.-fract(time*.055)));
      col+=vec3(.2,.85,1.)*band*(.07+edge*.8);
      col+=vec3(1.,.9,.7)*pow(max(dot(reflect(-sun,N),V),0.),26.)*.4*water;
      col+=vec3(.2,.7,1.)*pow(1.-max(dot(N,V),0.),2.6)*.85;
      gl_FragColor=vec4(col,1.);}`}));
  scene.add(mesh);
  clouds = new THREE.Mesh(new THREE.SphereGeometry(1.012, 72, 48), new THREE.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false}));
  scene.add(clouds);
  arcs = new THREE.Group(); scene.add(arcs);
  for (const [tiltX, tiltZ, radius, speed] of [[.5, .2, 1.22, .21], [-.9, .6, 1.34, -.15], [1.25, -.35, 1.47, .11]]) {
    const orbit = new THREE.Group(); orbit.rotation.set(tiltX, 0, tiltZ);
    const ring = new THREE.BufferGeometry().setFromPoints(Array.from({length: 129}, (_, i) => new THREE.Vector3(Math.cos(i / 64 * Math.PI) * radius, 0, Math.sin(i / 64 * Math.PI) * radius)));
    orbit.add(new THREE.Line(ring, new THREE.LineBasicMaterial({color: 0x57c8ff, transparent: true, opacity: .16, depthWrite: false})));
    const sat = new THREE.Group();
    sat.add(new THREE.Mesh(new THREE.BoxGeometry(.014, .014, .02), new THREE.MeshBasicMaterial({color: 0xffffff})));
    sat.add(new THREE.Mesh(new THREE.BoxGeometry(.07, .002, .016), new THREE.MeshBasicMaterial({color: 0x57c8ff})));
    orbit.add(sat); scene.add(orbit); sats.push({sat, radius, speed});
  }
  /* atmosphere */
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.09, 64, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 n;void main(){float i=pow(clamp(-n.z,0.,1.)*2.2,2.);gl_FragColor=vec4(.56,.83,1.,clamp(i,0.,.8));}'})));
  const stars = [];
  for (let i = 0; i < 900; i++) stars.push(...vec(Math.asin(Math.random() * 2 - 1) / rad, Math.random() * 360, 30).toArray());
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({color: 0xcfe8ff, size: .09})));
  controls(); new ResizeObserver(() => dirty = true).observe(wrap);
  const res = await fetch('countries-50m.json');
  if (!res.ok) throw new Error('map ' + res.status);
  topo = await res.json();
  features = topojson.feature(topo, topo.objects.countries).features;
  names = features.map(f => f.properties.name);
  /* NASA Earth Observatory imagery; the drawn planet below is the fallback */
  const [dayImage, nightImage] = await Promise.all([picture(W === 2048 ? 'media/earth-day-2k.jpg' : 'media/earth-day.jpg'), picture('media/earth-night.jpg')]);
  sat = dayImage; uniforms.real.value = sat ? 1 : 0;
  if (!sat) relief = makeRelief();
  uniforms.land.value = new THREE.CanvasTexture(landMask());
  uniforms.lights.value = new THREE.CanvasTexture(nightImage || cityLights());
  clouds.material.map = new THREE.CanvasTexture(field(1024, 512, (d, i, x, y, z) => {
    const warp = fbm(x * 3, y * 3, z * 3, 3), n = fbm(x * 5 + warp * 3, y * 11 + warp * 3, z * 5, 5);
    d[i] = d[i+1] = d[i+2] = 255; d[i+3] = Math.max(0, Math.min(1, (n - .5) * 4.2)) * 255;
  }));
  clouds.material.needsUpdate = true;
  paint(paintState.polities, paintState.hi); setArcs(arcList, arcColor);
  frame();
}
/* a flat regional map for side by side border comparison; box = [west, south, east, north] */
function flat(canvas, polities, box) {
  if (!topo) return;
  const [w0, s0, e0, n0] = box, g = canvas.getContext('2d'), cw = canvas.width, ch = canvas.height;
  const X = lon => (lon - w0) / (e0 - w0) * cw, Y = lat => (n0 - lat) / (n0 - s0) * ch;
  const owner = {}; polities.forEach(p => p.countries.forEach(c => owner[c] = p));
  g.fillStyle = '#0d3157'; g.fillRect(0, 0, cw, ch);
  for (const f of features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates, o = owner[f.properties.name];
    g.beginPath();
    for (const poly of polys) for (const ring of poly) {
      if (ring.some((p, i) => i && Math.abs(p[0] - ring[i - 1][0]) > 180)) continue;
      ring.forEach(([lon, lat], i) => g[i ? 'lineTo' : 'moveTo'](X(lon), Y(lat))); g.closePath();
    }
    g.fillStyle = o ? o.color : polities.length ? '#6d7f8f' : base(f.properties.name); g.fill('evenodd');
  }
  const key = f => owner[f.properties.name] || f.properties.name;
  g.strokeStyle = '#06182b'; g.lineWidth = 1.5; g.beginPath();
  for (const line of topojson.mesh(topo, topo.objects.countries, (a, b) => a === b || key(a) !== key(b)).coordinates)
    line.forEach(([lon, lat], i) => g[i && Math.abs(lon - line[i - 1][0]) < 180 ? 'lineTo' : 'moveTo'](X(lon), Y(lat)));
  g.stroke();
}
return {data: () => ({topo, features}), touched: f => { onTouch = f; }, lock, unlock, hover: f => { onHover = f; }, compare, reveal, solid, wave, frame: el => { frameInset = el; dirty = true; }, init, flat, paint, setArcs, fly, zoom, setMarks, centre, countryAt,
  names: () => names, setPick: f => { onPick = f; cv.classList.toggle('pick', !!f); },
  autoSpin: v => { spin = v; dirty = true; }};
})();
