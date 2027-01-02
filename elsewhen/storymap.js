/* The map of every scenario: its own states, borders, cities and seas, drawn over real mountains and a real sea floor.
   maps/land-0.json and land-1.json hold the border lines all worlds share, maps/<world>.json says who owns which piece,
   maps/ours.json is the world of today. Made by Elsewhen-studio/pipeline/mapmaker/build.py. Miller projection. */
window.StoryMap = (() => {
const BUILD = 'a627c294';
const RAD = Math.PI / 180, TOP = 112, BOTTOM = -64;
const miller = lat => 1.25 * Math.asinh(Math.tan(.8 * Math.max(-85, Math.min(85, lat)) * RAD)) / RAD;
const unmiller = y => Math.atan(Math.sinh(y * RAD / 1.25)) / (.8 * RAD);
const land = [null, null], tables = new Map(), layers = new Map(), asked = new Map(), pics = {}, tiles = new Map();
const striped = k => /dead|occupied|war zone|divided country|garrison|military zone/.test(k);
let stripes = null, water = null, wake = () => {}, probe = null;
const json = name => asked.get(name) || (asked.set(name, fetch(`maps/${name}.json?v=${BUILD}`).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); }).catch(e => { asked.delete(name); throw e; })), asked.get(name));
const picture = (key, src) => { if (pics[key]) return; const i = pics[key] = new Image(); i.decoding = 'async'; i.onload = () => { i.ready = true; wake(); }; i.src = 'media/ground/' + src; };

/* ---------- data ---------- */
function decode(t) {
  return t.a.map(a => {
    const n = (a.length - 2) / 2, p = new Float64Array(n * 2), box = [1e9, 1e9, -1e9, -1e9]; let x = 0, y = 0;
    for (let i = 0; i < n; i++) {
      x += a[2 + 2 * i]; y += a[3 + 2 * i]; const X = x * t.g, Y = y * t.g; p[2 * i] = X; p[2 * i + 1] = Y;
      if (X < box[0]) box[0] = X; if (X > box[2]) box[2] = X; if (Y < box[1]) box[1] = Y; if (Y > box[3]) box[3] = Y;
    }
    return {l: a[0], r: a[1], p, n, from: a[2] + ',' + a[3], to: x + ',' + y, box};
  });
}
function table(id, t) {
  const states = t.s.map((s, i) => ({i, name: s[0], color: s[1], kind: s[2].replace('~', ''), wild: wildKind(s[2]), striped: striped(s[2]), cap: s[3], text: s[4], label: s[5], area: s[6]}));
  let lines = null;
  if (t.l) { lines = new Path2D(); for (const l of t.l) { let x = l[0], y = l[1], last = null; for (let i = 0; i < l.length; i += 2) { if (i) { x += l[i]; y += l[i + 1]; } const X = x / 100, Y = -miller(y / 100); if (last === null || Math.abs(X - last) > 180) lines.moveTo(X, Y); else lines.lineTo(X, Y); last = X; } } }
  tables.set(id, {states, inner: !!t.i, lines, own: t.o, places: t.p.map(p => ({k: p[0], name: p[1], lat: p[2], lon: p[3], size: p[4], turn: p[5]}))});
}
const need = id => Promise.all([json('land-0'), json(id), json('ours')]).then(([l, t, o]) => { land[0] ||= decode(l); if (!tables.has(id)) table(id, t); if (!tables.has('ours')) table('ours', o); });
function load(id, ready) {
  wake = ready; const small = innerWidth < 900;
  picture('sea', 'sea.webp'); picture('r0', 'relief-0.webp'); picture('r1', 'relief-1.webp');
  need(id).then(() => {
    wake();
    json('water').then(w => { water ||= w; wake(); }).catch(() => {});
    const net = navigator.connection; if (net?.saveData || /2g/.test(net?.effectiveType || '')) return;
    setTimeout(() => json('land-1').then(f => { if (land[1]) return; (window.requestIdleCallback || (x => setTimeout(x, 60)))(() => { land[1] ||= decode(f); wake(); }); }).catch(() => {}), small ? 1200 : 300);
  }).catch(e => console.error('map', e));
  document.fonts?.load?.('600 20px Fraunces').then(() => wake()).catch(() => {});
}
const ready = id => !!land[0] && tables.has(id);

/* ---------- shapes of one world at one level of detail; flat = plain latitude for the globe ---------- */
const wildKind = k => k === 'peoples' || k === 'empty' || k[0] === '~';
function layer(id, level, flat) {
  const t = tables.get(id), L = land[level]; if (!t || !L) return null;
  const key = `${id}|${level}|${flat ? 1 : 0}`; if (layers.has(key)) return layers.get(key);
  const Y = flat ? v => -v : v => -miller(v), own = t.own, parts = t.states.map(() => []), sets = {coast: new Map(), firm: new Map(), soft: new Map(), none: new Map()};
  const grow = (b, a) => { b[0] = Math.min(b[0], a.box[0]); b[2] = Math.max(b[2], a.box[2]); b[1] = Math.min(b[1], Y(a.box[3])); b[3] = Math.max(b[3], Y(a.box[1])); };
  const stroke = (set, a) => {
    const c = `${Math.floor((a.box[0] + a.box[2]) / 60)},${Math.floor((a.box[1] + a.box[3]) / 50)}`; let m = set.get(c), pen = false;
    if (!m) set.set(c, m = {path: new Path2D(), box: [1e9, 1e9, -1e9, -1e9]});
    for (let i = 0; i < a.n; i++) {
      const x = a.p[2 * i], y = Y(a.p[2 * i + 1]);
      /* the cut along the date line is not a coast */
      if (i && Math.abs(x) > 179.98 && Math.abs(a.p[2 * i - 2]) > 179.98) pen = false;
      if (pen) m.path.lineTo(x, y); else m.path.moveTo(x, y); pen = true;
    }
    grow(m.box, a);
  };
  for (const a of L) {
    const o = a.l < 0 ? -1 : own[a.l], q = a.r < 0 ? -1 : own[a.r]; if (o === q) continue;
    if (o >= 0) parts[o].push([a, false]); if (q >= 0) parts[q].push([a, true]);
    stroke(o < 0 || q < 0 ? sets.coast : t.states[o].wild && t.states[q].wild ? (t.states[o].color === t.states[q].color ? sets.none : sets.soft) : sets.firm, a);
  }
  const shapes = parts.map(list => {
    const path = new Path2D(), box = [1e9, 1e9, -1e9, -1e9], at = new Map(), used = new Set();
    for (const e of list) { const s = e[1] ? e[0].to : e[0].from; if (!at.has(s)) at.set(s, []); at.get(s).push(e); }
    for (const first of list) {
      if (used.has(first)) continue;
      const begin = first[1] ? first[0].to : first[0].from; let e = first, start = true;
      while (e) {
        used.add(e); const [a, back] = e;
        for (let i = 0; i < a.n; i++) { const j = back ? a.n - 1 - i : i, x = a.p[2 * j], y = Y(a.p[2 * j + 1]); if (start) { path.moveTo(x, y); start = false; } else path.lineTo(x, y); }
        grow(box, a); const end = back ? a.from : a.to; if (end === begin) break;
        e = (at.get(end) || []).find(x => !used.has(x));
      }
      path.closePath();
    }
    return {path, box};
  });
  const made = {shapes, coast: [...sets.coast.values()], firm: [...sets.firm.values()], soft: [...sets.soft.values()]};
  layers.set(key, made); return made;
}
let rivers = null, lakes = null;
function wet() {
  if (rivers || !water) return;
  const trace = l => {
    let x = l[1], y = l[2]; const path = new Path2D(), box = [1e9, 1e9, -1e9, -1e9];
    for (let i = 1; i < l.length; i += 2) { if (i > 1) { x += l[i]; y += l[i + 1]; } const X = x / 100, Z = -miller(y / 100); if (i > 1) path.lineTo(X, Z); else path.moveTo(X, Z); box[0] = Math.min(box[0], X); box[2] = Math.max(box[2], X); box[1] = Math.min(box[1], Z); box[3] = Math.max(box[3], Z); }
    return {rank: l[0], path, box};
  };
  rivers = water.r.map(trace); lakes = water.l.map(trace);
}

/* ---------- drawing ---------- */
/* keeps the map from sliding off the top or bottom of its frame */
function clampY(view, h) {
  const half = h / (2 * view.k), lo = -TOP + half, hi = -BOTTOM - half;
  return lo > hi ? (-TOP - BOTTOM) / 2 : Math.max(lo, Math.min(hi, view.y));
}
const minK = (w, h) => Math.max(w / 360, h / (TOP - BOTTOM)), maxK = 62;
function relief(g, k, dpr, seen, moving) {
  const need = k * dpr, full = i => g.drawImage(i, -180, -TOP, 360, TOP - BOTTOM);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = moving ? 'low' : 'high';
  const low = pics.r0?.ready ? pics.r0 : null, mid = pics.r1?.ready ? pics.r1 : low;
  if (!mid) return;
  if (need < 6.5 && low) return full(low);
  if (need < 15 || moving) return full(mid);
  const W = 45, H = (TOP - BOTTOM) / 4;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
    const x = -180 + c * W, y = -TOP + r * H; if (!seen([x, y, x + W, y + H])) continue;
    const key = `${c}${r}`; let t = tiles.get(key);
    if (!t && !(r === 3 && c < 2)) {
      t = new Image(); t.decoding = 'async'; t.onload = () => { t.ready = true; wake(); }; t.src = `media/ground/r${key}.webp`; tiles.set(key, t);
      if (tiles.size > 12) { const old = tiles.keys().next().value; if (old !== key) tiles.delete(old); }
    }
    if (t?.ready) g.drawImage(t, x, y, W, H);
    else { const sx = mid.width / 8, sy = mid.height / 4; g.drawImage(mid, c * sx, r * sy, sx, sy, x, y, W, H); }
  }
}
/* diagonal lines that keep their size on the screen */
function hatch(g, k) {
  if (!stripes) { const c = document.createElement('canvas'); c.width = c.height = 12; const q = c.getContext('2d'); q.strokeStyle = '#0a0a10'; q.lineWidth = 2.6; q.beginPath(); for (const d of [-12, 0, 12]) { q.moveTo(d - 2, 14); q.lineTo(d + 14, -2); } q.stroke(); stripes = g.createPattern(c, 'repeat'); }
  stripes.setTransform?.(new DOMMatrix([1 / k, 0, 0, 1 / k, 0, 0])); g.fillStyle = stripes;
}
const FONT = 'Fraunces, Georgia, serif', SANS = '"Hanken Grotesk", system-ui, sans-serif', BARE = '#8c8672';
/* view: {x, y, k} in map units, w and h in CSS pixels. id: which world. plain: land without states. faith: colour for one of today's countries.
   selected: number of a state. pins: [lat, lon, radius] to keep clear. reveal: {x, y, r} shows the states only inside a growing circle */
function draw(g, view, w, h, dpr, {id, plain, faith, changed, selected = null, moving, pins = [], reveal, labels = true}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#0a1f3c'; g.fillRect(0, 0, w * dpr, h * dpr);
  const t = tables.get(id); if (!t || !land[0]) return false;
  view = {...view, y: clampY(view, h)};
  const {k} = view, level = land[1] && k > 5.2 && !moving ? 1 : 0, L = layer(id, level), today = tables.get('ours'), px = v => v / k;
  const vx0 = view.x - w / 2 / k, vx1 = view.x + w / 2 / k, vy0 = view.y - h / 2 / k, vy1 = view.y + h / 2 / k;
  for (const off of [-360, 0, 360]) {
    if (vx1 < off - 180 || vx0 > off + 180) continue;
    const seen = b => b[2] + off >= vx0 && b[0] + off <= vx1 && b[3] >= vy0 && b[1] <= vy1;
    g.setTransform(k * dpr, 0, 0, k * dpr, (w / 2 - (view.x - off) * k) * dpr, (h / 2 - view.y * k) * dpr); g.lineJoin = g.lineCap = 'round';
    if (pics.sea?.ready) g.drawImage(pics.sea, -180.02, -TOP, 360.04, TOP - BOTTOM);
    const each = (set, style, width, dash) => { g.strokeStyle = style; g.lineWidth = px(width); g.setLineDash(dash ? dash.map(px) : []); for (const m of set) if (seen(m.box)) g.stroke(m.path); g.setLineDash([]); };
    /* shallow water glow */
    if (!moving) { each(L.coast, '#7fd0ff14', 15); each(L.coast, '#7fd0ff24', 7); }
    const bare = () => { g.fillStyle = BARE; for (const s of L.shapes) if (seen(s.box)) g.fill(s.path, 'evenodd'); };
    const fill = () => {
      if (plain) return bare();
      if (faith && today) { const O = layer('ours', level); O.shapes.forEach((s, i) => { if (seen(s.box)) { g.fillStyle = g.strokeStyle = faith(today.states[i].name); g.lineWidth = px(.8); g.fill(s.path, 'evenodd'); g.stroke(s.path); } });
        if (changed) { hatch(g, k); g.globalAlpha = .55; O.shapes.forEach((s, i) => { if (seen(s.box) && changed(today.states[i].name)) g.fill(s.path, 'evenodd'); }); g.globalAlpha = 1; }
        return; }
      L.shapes.forEach((s, i) => { if (seen(s.box)) { g.fillStyle = t.states[i].color; g.fill(s.path, 'evenodd'); if (t.states[i].wild) { g.strokeStyle = g.fillStyle; g.lineWidth = px(1.2); g.stroke(s.path); } } });
      if (moving) return;
      hatch(g, k); g.globalAlpha = .3;
      L.shapes.forEach((s, i) => { if (t.states[i].striped && seen(s.box)) g.fill(s.path, 'evenodd'); }); g.globalAlpha = 1;
    };
    if (reveal) {
      bare(); g.save(); g.beginPath(); g.arc(reveal.x, reveal.y, reveal.r, 0, 7); g.clip(); fill(); each(L.firm, '#020914', 2.6); each(L.firm, '#fff1cf', 1.1); g.restore();
    } else fill();
    g.globalCompositeOperation = 'overlay'; relief(g, k, dpr, seen, moving); g.globalCompositeOperation = 'source-over';
    wet();
    if (lakes) { g.fillStyle = '#143a5e'; for (const l of lakes) if (l.rank <= (k > 9 ? 4 : k > 4 ? 2 : 0) && seen(l.box)) g.fill(l.path, 'evenodd'); }
    if (rivers && k > 3.4 && !moving) {
      const most = k > 22 ? 6 : k > 12 ? 5 : k > 7 ? 3 : 2; g.strokeStyle = '#8fcdf2'; g.globalAlpha = .55;
      for (const r of rivers) if (r.rank <= most && seen(r.box)) { g.lineWidth = px(Math.max(.5, (7 - r.rank) * Math.min(1, k / 22) * .42)); g.stroke(r.path); }
      g.globalAlpha = 1;
    }
    each(L.coast, '#c9ecff8c', .8);
    if (!plain && !reveal) {
      const z = Math.min(1, Math.max(.5, k / 9));
      if (!moving && !faith) each(L.firm, '#0209142e', 11 * z);
      if (t.inner) each(layer('ours', level).firm, '#fff1cf8c', .9);
      if (!moving) each(L.soft, '#fff6df66', 1, [3, 4]); each(L.firm, '#020914d0', 3.4 * z); each(L.firm, '#fff1cf', 1.35 * z);
      if (selected !== null && L.shapes[selected]) {
        const s = L.shapes[selected], dim = new Path2D(); dim.rect(-180, -TOP, 360, TOP - BOTTOM); dim.addPath(s.path);
        g.fillStyle = '#04101f70'; g.fill(dim, 'evenodd');
        if (seen(s.box)) { g.strokeStyle = '#ffd27a50'; g.lineWidth = px(6.5 * z); g.stroke(s.path); g.strokeStyle = '#fff'; g.lineWidth = px(1.5); g.stroke(s.path); }
      }
    }
    if (t.lines && !plain) { g.strokeStyle = '#2a0a04b0'; g.lineWidth = px(4); g.stroke(t.lines); g.strokeStyle = '#ff9a4d'; g.lineWidth = px(1.6); g.setLineDash([px(7), px(5)]); g.stroke(t.lines); g.setLineDash([]); }
    if (reveal) { g.strokeStyle = '#ffe2a8'; g.lineWidth = px(2); g.globalAlpha = Math.max(0, .9 - reveal.r / 260); g.beginPath(); g.arc(reveal.x, reveal.y, reveal.r, 0, 7); g.stroke(); g.globalAlpha = 1; }
  }
  if (labels) write(g, view, w, h, dpr, t, {plain, faith, selected, pins, reveal, id});
  return true;
}
/* the longest possible short rows for a name */
const two = (name, lines) => {
  const v = name.split(' '); let best = [name], m = 1e9; if (lines < 2 || v.length < 2) return best;
  for (let i = 1; i < v.length; i++) { const c = [v.slice(0, i).join(' '), v.slice(i).join(' ')], n = Math.max(c[0].length, c[1].length); if (n < m) { m = n; best = c; } }
  return best;
};
function write(g, view, w, h, dpr, t, {plain, faith, selected, pins, reveal, id}) {
  const {k} = view, taken = [], round = 360 * k, now = id === 'ours';
  const X = lon => { let x = (lon - view.x) * k; if (x > round / 2) x -= round; if (x < -round / 2) x += round; return x + w / 2; }, Y = lat => (-miller(lat) - view.y) * k + h / 2;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const p of pins) { const x = X(p[1]), y = Y(p[0]), r = p[2] || 20; taken.push([x - r, y - r, x + r, y + r]); }
  const space = v => { if ('letterSpacing' in g) g.letterSpacing = v + 'px'; };
  const put = (rows, x, y, size, turn, font, colour, gap, halo = '#030b17d9') => {
    g.font = font(size); space(gap * size);
    const wide = Math.max(...rows.map(r => g.measureText(r).width)), high = rows.length * size * 1.12, a = turn * RAD, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), bw = c * wide + s * high, bh = s * wide + c * high;
    const b = [x - bw / 2 - 2, y - bh / 2 - 1, x + bw / 2 + 2, y + bh / 2 + 1];
    if (b[2] < 0 || b[0] > w || b[3] < 0 || b[1] > h || taken.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) { space(0); return false; }
    taken.push(b); g.save(); g.translate(x, y); if (turn) g.rotate(a);
    g.strokeStyle = halo; g.lineWidth = Math.max(2.4, size * .2); g.fillStyle = colour;
    rows.forEach((r, i) => { const dy = (i - (rows.length - 1) / 2) * size * 1.12; g.strokeText(r, 0, dy); g.fillText(r, 0, dy); });
    g.restore(); space(0); return true;
  };
  const serif = s => `600 ${s}px ${FONT}`, slant = s => `italic 500 ${s}px ${FONT}`, sans = s => `600 ${s}px ${SANS}`, political = !plain && !reveal && !faith;
  if (political) for (const s of [...t.states].sort((a, b) => (b.i === selected) - (a.i === selected) || b.area - a.area)) {
    if (s.kind === 'empty') continue;
    const [lx, ly, turn, size, lines] = s.label, wild = s.wild, room = size * k; if (room < (wild ? 8.5 : 7) && s.i !== selected) continue;
    const rows = two(now || wild ? s.name : s.name.toUpperCase(), lines), font = wild ? slant : now ? sans : serif; let px = Math.max(10, Math.min(now ? 26 : wild ? 21 : 46, room * .9));
    g.font = font(px); const limit = Math.max(...rows.map(r => r.length)) * .66 * room * 1.12 + 8, wide = Math.max(...rows.map(r => g.measureText(r).width)) * 1.07; if (wide > limit && px > 10) px = Math.max(10, px * limit / wide);
    for (const z of [1, .78, .6]) if (px * z >= 9.5 && put(rows, X(lx), (-ly - view.y) * k + h / 2, px * z, -turn, font, wild ? '#f4ecd8cc' : '#fffaf0', wild ? .03 : now ? .01 : .07)) break;
  }
  /* worlds whose countries are the same as ours: their names appear once there is room */
  if (political && t.inner && tables.get('ours')) for (const s of [...tables.get('ours').states].sort((a, b) => b.area - a.area)) {
    const [lx, ly, , size, lines] = s.label, room = size * k; if (room < 9) continue;
    put(two(s.name, lines), X(lx), (-ly - view.y) * k + h / 2, Math.max(10.5, Math.min(18, room * .62)), 0, sans, '#eef4fbe6', .01);
  }
  if (!now) for (const p of t.places) {
    const s = p.size * k * .5;
    if (p.k === '=' && s >= 9 && s < 120) put(two(p.name, p.name.length > 14 ? 2 : 1), X(p.lon), Y(p.lat), Math.min(30, s), p.turn, slant, '#9fd0f0cc', .12, '#04122600');
    if (p.k === '~' && political && s >= 8.5 && k > 4.5) put([p.name], X(p.lon), Y(p.lat), Math.min(22, Math.max(10, s)), p.turn, slant, '#ffe9c4d0', .1, '#1a0d08a0');
  }
  if (!political) return;
  /* reactors */
  for (const p of t.places) if (p.k === '!') {
    const x = X(p.lon), y = Y(p.lat), q = k < 6 ? 2.6 : 5; if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
    g.beginPath(); g.arc(x, y, q, 0, 7); g.fillStyle = '#ffd24a'; g.fill(); g.strokeStyle = '#1a1405'; g.lineWidth = k < 6 ? 1 : 1.6; g.stroke();
    if (k >= 6) { g.fillStyle = '#1a1405'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, 4, i * 2.094 - .52, i * 2.094 + .52); g.fill(); } taken.push([x - 6, y - 6, x + 6, y + 6]); }
    if (k >= 13) { g.font = sans(11); const half = g.measureText(p.name).width / 2; [[half + 10, 0], [-half - 10, 0], [0, 14]].some(([dx, dy]) => put([p.name], x + dx, y + dy, 11, 0, sans, '#ffe9a8', 0)); }
  }
  const cities = [...t.states.filter(s => s.cap).map(s => ({name: s.cap[0], lat: s.cap[1], lon: s.cap[2], size: s.area > 120 ? 1.4 : 2, cap: true})), ...(now ? [] : t.places.filter(p => p.k === '*'))].sort((a, b) => a.size - b.size);
  for (const c of cities) {
    if (k < (c.size < 1.5 ? 4.6 : c.size < 2.5 ? 8 : 13)) continue;
    const x = X(c.lon), y = Y(c.lat); if (x < -60 || x > w + 60 || y < -20 || y > h + 20) continue;
    const big = c.cap || c.size < 1.5, r = big ? 3.4 : 2.4, s = big ? 12.5 : 11.5; g.font = sans(s); const half = g.measureText(c.name).width / 2;
    if (![[half + 8, 0], [-half - 8, 0], [0, -12], [0, 13]].some(([dx, dy]) => put([c.name], x + dx, y + dy, s, 0, sans, '#ffffff', 0))) continue;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c.cap ? '#ffd27a' : '#fff'; g.strokeStyle = '#030b17'; g.lineWidth = 1.6; g.fill(); g.stroke(); taken.push([x - r - 1, y - r - 1, x + r + 1, y + r + 1]);
  }
}

/* while a finger drags or pinches, a larger finished picture slides along; it is drawn anew only when the view leaves it */
let snap = null;
function slide(g, view, w, h, dpr, opts) {
  const key = [opts.id, opts.selected, !!opts.plain, !!opts.faith, w, h].join(), v = {...view, y: clampY(view, h)}, M = 1.5;
  const fits = snap && snap.key === key && (() => { const z = v.k / snap.k, dx = Math.abs(v.x - snap.x), hw = w / 2 / v.k, hh = h / 2 / v.k; return z < 2 && z > .7 && dx + hw <= snap.w / 2 / snap.k && v.y - hh >= snap.y - snap.h / 2 / snap.k - .01 && v.y + hh <= snap.y + snap.h / 2 / snap.k + .01; })();
  if (!fits) {
    const c = snap?.c || document.createElement('canvas'), W = Math.round(w * M), H = Math.round(h * M); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    if (!draw(c.getContext('2d'), v, W, H, 1, {...opts, moving: true})) return draw(g, view, w, h, dpr, opts);
    snap = {c, key, x: v.x, y: clampY(v, H), k: v.k, w: W, h: H};
  }
  const z = v.k / snap.k; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0a1f3c'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'low';
  g.drawImage(snap.c, w / 2 + (snap.x - v.x) * v.k - snap.w * z / 2, h / 2 + (snap.y - v.y) * v.k - snap.h * z / 2, snap.w * z, snap.h * z);
}
/* ---------- questions about a place ---------- */
function at(id, lat, lon) {
  const L = layer(id, 0); if (!L) return -1;
  probe ||= document.createElement('canvas').getContext('2d');
  const x = ((lon + 540) % 360 + 360) % 360 - 180, y = -miller(lat);
  const inside = (s, a, b) => a >= s.box[0] - .01 && a <= s.box[2] + .01 && b >= s.box[1] - .01 && b <= s.box[3] + .01 && probe.isPointInPath(s.path, a, b, 'evenodd');
  let i = L.shapes.findIndex(s => inside(s, x, y));
  /* near a coast or on a small island: look a little around */
  for (let r = .4; i < 0 && r <= 1.3; r += .45) for (let a = 0; a < 8 && i < 0; a++) i = L.shapes.findIndex(s => inside(s, x + r * Math.cos(a * .785), y + r * Math.sin(a * .785)));
  return i;
}
const states = id => tables.get(id)?.states || [], inner = id => !!tables.get(id)?.inner;
/* the stories were written with these shorter names for some of today's countries */
const OLD = {'DR Congo': 'Dem. Rep. Congo', 'United States': 'United States of America', 'Bosnia and Herzegovina': 'Bosnia and Herz.', 'Ivory Coast': "Côte d'Ivoire", 'South Sudan': 'S. Sudan', 'Central African Republic': 'Central African Rep.', 'North Macedonia': 'Macedonia', 'Dominican Republic': 'Dominican Rep.', 'Equatorial Guinea': 'Eq. Guinea', 'Western Sahara': 'W. Sahara', 'Solomon Islands': 'Solomon Is.', Eswatini: 'eSwatini', 'East Timor': 'Timor-Leste', 'Cape Verde': 'Cabo Verde'};
const oldName = n => OLD[n] || n, sameName = (now, old) => now === old || oldName(now) === old;
/* which of today's countries lie inside a state, largest first; part: only a piece of it */
function today(id, i) {
  const t = tables.get(id), o = tables.get('ours'); if (!t || !o) return [];
  const all = new Map(); o.own.forEach((c, u) => { const m = all.get(c) || [0, 0]; m[0]++; if (t.own[u] === i) m[1]++; all.set(c, m); });
  return [...all].filter(([, m]) => m[1]).map(([c, m]) => ({name: o.states[c].name, area: o.states[c].area, part: m[1] < m[0]})).sort((a, b) => b.area - a.area);
}
return {load, need, ready, draw, slide, fresh: () => { snap = null; }, at, states, inner, oldName, sameName, today, layer, miller, unmiller, clampY, minK, maxK, build: BUILD};
})();
