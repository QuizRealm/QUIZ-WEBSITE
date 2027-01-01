"""Build assets/maps/world.js, and with "hd" the finer assets/maps/world-hd.js, from world-atlas data.
Usage: python tools/build_world_map.py [hd]"""
import json, math, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
HD = 'hd' in sys.argv
topo = json.loads((ROOT / 'elsewhen' / ('countries-10m.json' if HD else 'countries-50m.json')).read_text(encoding='utf-8'))
W, XMAX, YMAX = 1000.0, 0.8707 * math.pi, 1.4224
K = W / (2 * XMAX)
H = round(2 * YMAX * K)
def project(lon, lat):
    l, p = math.radians(lon), math.radians(lat)
    p2 = p * p; p4 = p2 * p2
    x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)))
    y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    return W / 2 + x * K, H / 2 - y * K
sx, sy = topo['transform']['scale']; tx, ty = topo['transform']['translate']
arcs = []
for arc in topo['arcs']:
    x = y = 0; pts = []
    for dx, dy in arc:
        x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
    arcs.append(pts)
def ring(indexes):
    out = []
    for i in indexes:
        pts = arcs[i] if i >= 0 else arcs[~i][::-1]
        out += pts[1:] if out else pts
    return out
def simplify(pts, tol):
    if len(pts) < 5: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop(); ax, ay = pts[a]; bx, by = pts[b]; dx, dy = bx - ax, by - ay; n = math.hypot(dx, dy)
        best, at = 0, None
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * px - dx * py + bx * ay - by * ax) / n if n > 1e-9 else math.hypot(px - ax, py - ay)
            if d > best: best, at = d, i
        if best > tol: keep[at] = True; stack += [(a, at), (at, b)]
    return [p for p, k in zip(pts, keep) if k]
def area(p): return abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p)))) / 2
paths, centres = {}, {}
for g in topo['objects']['countries']['geometries']:
    name = g['properties']['name']
    polys = [g['arcs']] if g['type'] == 'Polygon' else g['arcs']
    parts = []
    for poly in polys:
        for r in poly:
            ll = ring(r)
            # a ring that crosses the date line is unwrapped and drawn on both sides, so no line smears across the map
            crosses = any(abs(ll[i][0] - ll[i - 1][0]) > 180 and ll[i][1] > -60 for i in range(1, len(ll)))
            if crosses:
                lon = ll[0][0]; flat = [ll[0]]
                for i in range(1, len(ll)):
                    step = ll[i][0] - ll[i - 1][0]
                    if step > 180: step -= 360
                    if step < -180: step += 360
                    lon += step; flat.append((lon, ll[i][1]))
                shift = -360 if max(x for x, _ in flat) > 180 else 360
                for off in (0, shift):
                    parts.append([project(x + off, y) for x, y in flat])
            else:
                parts.append([project(x, y) for x, y in ll])
    parts.sort(key=area, reverse=True)
    if not parts: continue
    big = next((q for q in parts if 0 <= sum(x for x, _ in q) / len(q) <= W), parts[0])
    xs, ys = [p[0] for p in big], [p[1] for p in big]
    centres[name] = [round((min(xs) + max(xs)) / 2, 1), round((min(ys) + max(ys)) / 2, 1), 1 if max(max(xs) - min(xs), max(ys) - min(ys)) < 7 else 0]
    d = ''
    for i, part in enumerate(parts):
        if i and area(part) < (0.03 if HD else 0.4): continue
        s = simplify(part, 0.06 if HD else 0.22)
        if len(s) < 3: s = part
        d += 'M' + 'L'.join((f'{x:.2f} {y:.2f}' if HD else f'{x:.1f} {y:.1f}') for x, y in s) + 'Z'
    paths[name] = d
out = ROOT / 'assets' / 'maps'; out.mkdir(parents=True, exist_ok=True)
target = out / ('world-hd.js' if HD else 'world.js')
data = {'paths': paths} if HD else {'w': int(W), 'h': H, 'paths': paths, 'centres': centres}
target.write_text('/* Country outlines from Natural Earth via world-atlas. Built by tools/build_world_map.py. */\nwindow.' +
    ('WORLD_HD=' if HD else 'WORLD=') + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(target.name, len(paths), 'countries,', round(target.stat().st_size / 1024), 'KB')
