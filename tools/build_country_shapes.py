"""Country outlines for Guess the Country, drawn from the Natural Earth borders (public domain).
Usage: python tools/build_country_shapes.py <countries-10m.json>   writes assets/country-shapes.js"""
import json, math, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
topo = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
sx, sy = topo['transform']['scale']; tx, ty = topo['transform']['translate']
arcs = []
for arc in topo['arcs']:
    x = y = 0; line = []
    for dx, dy in arc: x += dx; y += dy; line.append((x * sx + tx, y * sy + ty))
    arcs.append(line)
def ring(ids):
    out = []
    for i in ids:
        line = arcs[i] if i >= 0 else arcs[~i][::-1]
        out += line if not out else line[1:]
    return out
def polygons(g): return [[ring(r) for r in p] for p in ([g['arcs']] if g['type'] == 'Polygon' else g['arcs'])]
def area(r): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2 * math.cos(math.radians(sum(p[1] for p in r) / len(r)))
def middle(r):
    a = cx = cy = 0
    for p, q in zip(r, r[1:] + r[:1]):
        c = p[0] * q[1] - q[0] * p[1]; a += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c
    return (cx / (3 * a), cy / (3 * a)) if a else r[0]
shapes = {g['properties']['name']: polygons(g) for g in topo['objects']['countries']['geometries'] if g.get('arcs')}
# United Nations borders: Crimea with Ukraine, Somaliland with Somalia, the north of Cyprus with Cyprus
crimea = [p for p in shapes['Russia'] if 32 < middle(p[0])[0] < 36.7 and 44 < middle(p[0])[1] < 46.3]
assert crimea, 'Crimea not found'
shapes['Russia'] = [p for p in shapes['Russia'] if p not in crimea]; shapes['Ukraine'] += crimea
shapes['Somalia'] += shapes['Somaliland']; shapes['Cyprus'] += shapes['N. Cyprus']
REACH = {'Indonesia': 40, 'Canada': 70, 'Russia': 200, 'Philippines': 16, 'Japan': 17, 'Malaysia': 16, 'Papua New Guinea': 14, 'Greece': 9, 'Chile': 30, 'Norway': 12, 'New Zealand': 12, 'Argentina': 30, 'Australia': 30, 'China': 30, 'Equatorial Guinea': 6, 'Portugal': 5, 'Ecuador': 7}
def simplify(points, eps):
    if len(points) < 4: return points
    keep = [False] * len(points); keep[0] = keep[-1] = True; stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop(); (x1, y1), (x2, y2) = points[a], points[b]; L = math.hypot(x2 - x1, y2 - y1); best = 0; at = 0
        for i in range(a + 1, b):
            x, y = points[i]; d = abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / L if L > 1e-9 else math.hypot(x - x1, y - y1)
            if d > best: best, at = d, i
        if best > eps: keep[at] = True; stack += [(a, at), (at, b)]
    return [p for p, k in zip(points, keep) if k]
out = []
for line in (ROOT / 'site/geo/countries.txt').read_text(encoding='utf-8').splitlines():
    if not line.strip() or line.startswith('#'): continue
    parts = [p.strip() for p in line.split('|')] + [''] * 5
    name, source, continent, capital, also = parts[:5]
    polys = [[[(x + 360 if name == 'Russia' and x < 0 else x, y) for x, y in r] for r in p] for p in shapes[source or name]]
    polys.sort(key=lambda p: -area(p[0])); mx, my = middle(polys[0][0]); total = area(polys[0][0])
    reach = REACH.get(name, 13)
    polys = [p for p in polys if math.hypot((middle(p[0])[0] - mx) * math.cos(math.radians(my)), middle(p[0])[1] - my) < reach and area(p[0]) > total * .0006]
    pts = [q for p in polys for q in p[0]]; lon = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2; lat = (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2
    f0, l0 = math.radians(lat), math.radians(lon)
    def project(p):  # equal area, centred on the country
        f, l = math.radians(p[1]), math.radians(p[0]) - l0
        k = math.sqrt(2 / max(1e-9, 1 + math.sin(f0) * math.sin(f) + math.cos(f0) * math.cos(f) * math.cos(l)))
        return k * math.cos(f) * math.sin(l), -k * (math.cos(f0) * math.sin(f) - math.sin(f0) * math.cos(f) * math.cos(l))
    flat = [[[project(q) for q in r] for r in p] for p in polys]
    xs = [q[0] for p in flat for q in p[0]]; ys = [q[1] for p in flat for q in p[0]]
    scale = 480 / max(max(xs) - min(xs), max(ys) - min(ys)); ox, oy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    path = ''
    for p in flat:
        for k, r in enumerate(p):
            if k and area(polys[flat.index(p)][k]) < total * .01: continue   # leave out specks inside a country
            r = simplify([((x - ox) * scale + 250, (y - oy) * scale + 250) for x, y in r], 1.1)
            if len(r) < 4: continue
            dots = [(round(x), round(y)) for x, y in r]; path += f'M{dots[0][0]} {dots[0][1]}l'
            path += ' '.join(f'{b[0]-a[0]} {b[1]-a[1]}' for a, b in zip(dots, dots[1:]) if a != b).replace(' -', '-') + 'z'
    if mx > 180: mx -= 360
    out.append([name, continent, capital, [a.strip() for a in also.split(',')] if also else [], round(my, 1), round(mx, 1), path])
text = '/* Outlines: Natural Earth, public domain. Built by tools/build_country_shapes.py */\nwindow.COUNTRY_SHAPES=[\n' + ',\n'.join(json.dumps(o, ensure_ascii=False, separators=(',', ':')) for o in out) + '\n];\n'
(ROOT / 'assets/country-shapes.js').write_text(text, encoding='utf-8', newline='\n')
print(len(out), 'countries', len(text) // 1024, 'KB')
