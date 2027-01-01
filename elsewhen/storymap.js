/* The story's map: satellite terrain, crisp coastlines, and borders that say who rules what. Miller projection. */
window.StoryMap = (() => {
const RAD = Math.PI / 180;
const miller = lat => 1.25 * Math.asinh(Math.tan(.8 * Math.max(-80, Math.min(82, lat)) * RAD)) / RAD;
const unmiller = y => Math.atan(Math.sinh(y * RAD / 1.25)) / (.8 * RAD);
const TOP = miller(82), BOTTOM = miller(-58);
let coarse = null, fine = null, base = null, wanted = false, onReady = () => {};

/* country paths, plus the four kinds of line, for one set of powers */
function build(topo) {
  const features = topojson.feature(topo, topo.objects.countries).features.filter(f => f.properties.name !== 'Antarctica');
  const shapes = features.map(f => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates, path = new Path2D();
    let label = null, best = 0;
    for (const poly of polys) for (let r = 0; r < poly.length; r++) {
      let prev = null, off = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      poly[r].forEach(([lon, lat], i) => {
        if (prev !== null && Math.abs(lon - prev) > 180) off += lon < prev ? 360 : -360;
        prev = lon; const x = lon + off, y = -miller(lat);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        i ? path.lineTo(x, y) : path.moveTo(x, y);
      });
      path.closePath();
      if (!r && (x1 - x0) * (y1 - y0) > best) { best = (x1 - x0) * (y1 - y0); label = {x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0}; }
    }
    return {name: f.properties.name, path, label};
  });
  return {topo, shapes, lines: new Map()};
}
function lines(layer, polities) {
  const id = polities.map(p => p.name).join('|');
  if (layer.lines.has(id)) return layer.lines.get(id);
  const owner = {}; polities.forEach(p => p.countries.forEach(c => owner[c] = p));
  const o = g => owner[g.properties.name];
  const make = filter => {
    const path = new Path2D();
    for (const line of topojson.mesh(layer.topo, layer.topo.objects.countries, filter).coordinates)
      line.forEach(([lon, lat], i) => path[i && Math.abs(lon - line[i - 1][0]) < 180 ? 'lineTo' : 'moveTo'](lon, -miller(lat)));
    return path;
  };
  const set = {
    owner,
    coast: make((a, b) => a === b),
    plain: make((a, b) => a !== b && !o(a) && !o(b)),
    inside: make((a, b) => a !== b && !!o(a) && o(a) === o(b)),
    power: make((a, b) => a !== b && (o(a) || o(b)) && o(a) !== o(b))
  };
  layer.lines.set(id, set);
  return set;
}
/* the satellite picture is flat latitude, so restretch it row by row to match the map */
function projectBase(img) {
  const w = Math.min(img.width, window.innerWidth < 900 ? 2048 : 4096), h = Math.round(w * (TOP - BOTTOM) / 360);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    const lat = unmiller(TOP - (y + .5) / h * (TOP - BOTTOM));
    g.drawImage(img, 0, Math.max(0, Math.min(img.height - 1, (90 - lat) / 180 * img.height - .5)), img.width, 1, 0, y, w, 1);
  }
  g.fillStyle = '#04122440'; g.fillRect(0, 0, w, h);
  return c;
}
function load(ready) {
  onReady = ready;
  /* use the globe's outlines when there is a globe, otherwise fetch them ourselves */
  const shared = coarse ? null : Globe.data?.()?.topo;
  if (shared) coarse = build(shared);
  if (!coarse) fetch('countries-50m.json').then(r => r.json()).then(t => { coarse ||= build(t); onReady(); }).catch(e => console.error('map outlines', e));
  if (wanted) return;
  wanted = true;
  const img = new Image();
  img.onload = () => { base = projectBase(img); onReady(); };
  img.src = window.innerWidth < 900 ? 'media/earth-day-2k.jpg' : 'media/earth-day.jpg';
  /* detailed coastlines arrive a little later and are used once the map is still */
  const net = navigator.connection;
  if (net?.saveData || /2g|3g/.test(net?.effectiveType || '')) return;
  fetch('countries-10m.json').then(r => r.ok ? r.json() : null).then(t => {
    if (t) (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => { fine = build(t); onReady(); });
  }).catch(() => {});
}
/* keeps the map from sliding off the top or bottom of its frame */
function clampY(view, h) {
  const half = h / (2 * view.k), lo = -TOP + half, hi = -BOTTOM - half;
  return lo > hi ? (-TOP - BOTTOM) / 2 : Math.max(lo, Math.min(hi, view.y));
}
/* view: {x, y, k} in map units, w and h in CSS pixels */
function draw(g, view, w, h, dpr, {polities, selected, moving, faith, mark, names = [], avoid = []}) {
  if (!coarse) return;
  view = {...view, y: clampY(view, h)};
  const layer = !moving && fine && view.k > w / 130 ? fine : coarse, set = lines(layer, polities), {k} = view, t = Math.min(1, Math.max(.45, k / 7));
  const sx = x => (x - view.x) * k + w / 2, sy = y => (y - view.y) * k + h / 2;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#06101f'; g.fillRect(0, 0, w * dpr, h * dpr);
  g.setTransform(k * dpr, 0, 0, k * dpr, (w / 2 - view.x * k) * dpr, (h / 2 - view.y * k) * dpr);
  if (base) g.drawImage(base, -180, -TOP, 360, TOP - BOTTOM);
  if (faith) { g.fillStyle = '#06101fb3'; g.fillRect(-180, -TOP, 360, TOP - BOTTOM); }
  const px = v => v / k;
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#4fc3ff30'; g.lineWidth = px(7 * t); g.stroke(set.coast);
  for (const s of layer.shapes) {
    const p = set.owner[s.name];
    const fill = faith ? faith(s.name) + 'c8' : p ? p.color + (selected && s.name !== selected ? '73' : 'a6') : selected && s.name !== selected ? '#06101f8c' : base ? '#06101f30' : '#1d3049';
    g.fillStyle = fill; g.fill(s.path, 'evenodd');
  }
  g.strokeStyle = '#9fdcff99'; g.lineWidth = px(.9); g.stroke(set.coast);
  g.strokeStyle = '#ffffff55'; g.lineWidth = px(.8); g.stroke(set.plain);
  g.setLineDash([px(3), px(4)]); g.strokeStyle = '#ffffffb0'; g.lineWidth = px(1); g.stroke(set.inside); g.setLineDash([]);
  /* the frontier of a power: dark casing under a bright line */
  if (faith) { g.strokeStyle = '#ffffff80'; g.lineWidth = px(1); g.stroke(set.power); }
  else {
    g.strokeStyle = '#020914'; g.lineWidth = px(5 * t); g.stroke(set.power);
    g.strokeStyle = '#fff3d6'; g.lineWidth = px(2.1 * t); g.stroke(set.power);
  }
  const s = selected && layer.shapes.find(x => x.name === selected);
  if (s) {
    g.save(); g.shadowColor = '#ff5c8a'; g.shadowBlur = 22 * dpr; g.strokeStyle = '#ff5c8a'; g.lineWidth = px(4.5); g.stroke(s.path); g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = px(1.6); g.stroke(s.path);
  }
  if (mark) { g.strokeStyle = '#ffffff'; g.lineWidth = px(2.4); for (const x of layer.shapes) if (mark(x.name)) g.stroke(x.path); }
  /* names */
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const taken = avoid.map(([lat, lon]) => { const x = sx(lon), y = sy(-miller(lat)); return [x - 10, y - 10, x + 10, y + 10]; });
  const write = (text, x, y, size, weight, colour, spacing = 0) => {
    if (x < -50 || y < -20 || x > w + 50 || y > h + 20) return;
    g.font = `${weight} ${size}px "Hanken Grotesk", system-ui, sans-serif`;
    if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
    const half = g.measureText(text).width / 2;
    x = Math.max(half + 6, Math.min(w - half - 6, x));
    const box = [x - half - 4, y - size * .7, x + half + 4, y + size * .7];
    if (taken.some(t => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) return;
    taken.push(box);
    g.strokeStyle = '#020914d9'; g.lineWidth = 3.5; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  };
  for (const n of names) {
    const x = sx(n.lon), y = sy(-miller(n.lat));
    g.font = '800 13px "Hanken Grotesk", system-ui, sans-serif';
    const half = g.measureText(n.label).width / 2;
    for (const [dx, dy] of [[0, -17], [half + 14, 0], [-half - 14, 0], [0, 17]]) { const before = taken.length; write(n.label, x + dx, y + dy, 13, 800, '#ffffff'); if (taken.length > before) break; }
  }
  if (s?.label) write(s.name === 'Dem. Rep. Congo' ? 'CENTRAL AFRICA' : s.name.toUpperCase(), sx(s.label.x), sy(s.label.y), 17, 800, '#fff', 2);
  if (!faith && !names.length) for (const p of polities) {
    const first = layer.shapes.find(x => x.name === p.countries[0]);
    if (first?.label && first.label.w * k > p.name.length * 7) write(p.name.toUpperCase(), sx(first.label.x), sy(first.label.y) + (first.name === selected ? 20 : 0), 12, 700, '#fff3d6', 1);
  }
  if (!names.length) for (const c of layer.shapes) if (c.name !== selected && c.label && c.label.w * k > c.name.length * 7 + 26) write(c.name, sx(c.label.x), sy(c.label.y), 12, 500, '#e4eefa');
}
const hit = (g, x, y) => { if (!coarse) return; g.setTransform(1, 0, 0, 1, 0, 0); return coarse.shapes.find(s => g.isPointInPath(s.path, x, y, 'evenodd'))?.name; };
return {load, draw, hit, miller, clampY};
})();
