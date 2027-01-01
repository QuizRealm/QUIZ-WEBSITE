"""Build the feature layers of Mystery Maps (assets/maps/layers/*.json) from survey data.
Usage: python tools/build_map_layers.py <data-folder>
The data folder holds: natural-earth/ne_10m_*.geojson (public domain), ourairports/airports.csv (public domain),
plates/PB2002_boundaries.json (Bird 2003, via fraxen/tectonicplates, ODbL) and usgs/quakes-m6-since-1976.csv (public domain).
The rainforest mask is traced from NASA's Blue Marble, already in elsewhen/media."""
import csv, json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(sys.argv[1])
OUT = ROOT / 'assets' / 'maps' / 'layers'
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1000, 520
K = W / (2 * 0.8707 * math.pi)
BANDS = 8  # features are grouped west to east so each map can light up in a wave

def project(lon, lat):
    l, p = math.radians(lon), math.radians(lat)
    p2 = p * p; p4 = p2 * p2
    x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)))
    y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    return (W / 2 + x * K, H / 2 - y * K)

def simplify(pts, tol):
    if len(pts) < 3: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay; norm = math.hypot(dx, dy)
        best, at = 0, None
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * (px - ax) - dx * (py - ay)) / norm if norm > 1e-9 else math.hypot(px - ax, py - ay)
            if d > best: best, at = d, i
        if best > tol:
            keep[at] = True; stack += [(a, at), (at, b)]
    return [p for p, k in zip(pts, keep) if k]

def num(v): return f'{v:.2f}'.rstrip('0').rstrip('.')
def path(pts, close=False): return 'M' + 'L'.join(f'{num(x)} {num(y)}' for x, y in pts) + ('Z' if close else '')
def area(r): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2
def band(x): return max(0, min(BANDS - 1, int(x / W * BANDS)))

def rings(geometry):
    g = geometry
    if g['type'] == 'Polygon': return [r for r in g['coordinates']]
    return [r for p in g['coordinates'] for r in p]

def lines(geometry):
    return [geometry['coordinates']] if geometry['type'] == 'LineString' else geometry['coordinates']

def add_area(bands, geometry, tol=0.07, smallest=0.01):
    for ring in rings(geometry):
        crosses = any(abs(ring[i][0] - ring[i - 1][0]) > 180 and ring[i][1] > -60 for i in range(1, len(ring)))
        if crosses:  # unwrap and draw on both sides of the date line
            lon = ring[0][0]; flat = [(lon, ring[0][1])]
            for i in range(1, len(ring)):
                step = (ring[i][0] - ring[i - 1][0] + 180) % 360 - 180
                lon += step; flat.append((lon, ring[i][1]))
            shift = -360 if max(x for x, _ in flat) > 180 else 360
            versions = [[project(x + off, y) for x, y in flat] for off in (0, shift)]
        else:
            versions = [[project(x, y) for x, y, *_ in ring]]
        for pts in versions:
            s = simplify(pts, tol)
            if len(s) < 3 or area(s) < smallest: continue
            bands[band(sum(x for x, _ in s) / len(s))].append(path(s, True))

def add_line(bands, coords, tol=0.07):
    part = []
    parts = [part]
    for i, (lon, lat, *_) in enumerate(coords):
        if i and abs(lon - coords[i - 1][0]) > 180:
            part = []; parts.append(part)
        part.append(project(lon, lat))
    for p in parts:
        if len(p) > 1:
            s = simplify(p, tol)
            bands[band(sum(x for x, _ in s) / len(s))].append(path(s))

def empty(): return [[] for _ in range(BANDS)]
def joined(bands): return [''.join(b) for b in bands]
def dot_bands(points):
    """points: (lon, lat). A zero-length stroke with round caps draws one dot per point inside a single path."""
    bands = empty()
    for lon, lat in points:
        x, y = project(lon, lat)
        bands[band(x)].append(f'M{num(x)} {num(y)}h.01')
    return joined(bands)

def spots(points, most=14, apart=48):
    """A few well-separated places for the icons shown after the answer."""
    chosen = []
    for lon, lat in points:
        x, y = project(lon, lat)
        if all(math.hypot(x - a, y - b) > apart for a, b in chosen): chosen.append((round(x, 1), round(y, 1)))
        if len(chosen) == most: break
    return chosen

def middle(geometry):
    pts = [p for r in (rings(geometry) if 'Polygon' in geometry['type'] else lines(geometry)) for p in r]
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))

def extent(geometry):
    pts = [project(p[0], p[1]) for r in (rings(geometry) if 'Polygon' in geometry['type'] else lines(geometry)) for p in r]
    return (max(x for x, _ in pts) - min(x for x, _ in pts)) * (max(y for _, y in pts) - min(y for _, y in pts))

def save(name, **data):
    target = OUT / f'{name}.json'
    target.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{name:10} {target.stat().st_size / 1024:6.0f} KB')

def earth(name):
    features = json.loads((DATA / 'natural-earth' / f'ne_10m_{name}.geojson').read_text(encoding='utf-8'))['features']
    for f in features:
        f['properties'] = {k.lower(): v for k, v in f['properties'].items()}
    return [f for f in features if f['geometry']]

def area_layer(name, features, **kw):
    bands = empty()
    for f in features: add_area(bands, f['geometry'], **kw)
    big = sorted(features, key=lambda f: -extent(f['geometry']))
    save(name, areas=joined(bands), spots=spots([middle(f['geometry']) for f in big]))

# deserts and mountain ranges
regions = earth('geography_regions_polys')
dry = [f for f in regions if (f['properties']['featurecla'] == 'Desert' and f['properties']['name'] not in ('PUNJAB', 'CAATINGAS'))
       or f['properties']['name'] in ('GREAT BASIN', 'PATAGONIA')]
area_layer('deserts', dry)
area_layer('mountains', [f for f in regions if f['properties']['featurecla'] == 'Range/mtn'])

# ice: glaciers and ice caps
area_layer('ice', earth('glaciated_areas'), tol=0.07, smallest=0.004)

# rivers: the great trunks, their larger tributaries, and the big lakes
rivers = [f for f in earth('rivers_lake_centerlines') if f['properties']['featurecla'] != 'Lake Centerline' or f['properties']['scalerank'] <= 4]
main, side, water = empty(), empty(), empty()
for f in rivers:
    rank = f['properties']['scalerank']
    if rank <= 6:
        for c in lines(f['geometry']): add_line(main if rank <= 3 else side, c)
for f in earth('lakes'):
    if f['properties']['scalerank'] <= 3: add_area(water, f['geometry'], smallest=0.05)
trunks = sorted((f for f in rivers if f['properties']['scalerank'] <= 2), key=lambda f: -extent(f['geometry']))
save('rivers', lines=joined(main), thin=joined(side), areas=joined(water), spots=spots([tuple(lines(f['geometry'])[0][len(lines(f['geometry'])[0]) // 2][:2]) for f in trunks]))

# coral reefs
reefs = earth('reefs')
bands = empty()
for f in reefs:
    for c in lines(f['geometry']): add_line(bands, c, tol=0.05)
save('corals', reefs=joined(bands), spots=spots([middle(f['geometry']) for f in sorted(reefs, key=lambda f: f['properties']['scalerank'])]))

# plate boundaries
plates = json.loads((DATA / 'plates' / 'PB2002_boundaries.json').read_text(encoding='utf-8'))['features']
bands = empty()
for f in plates:
    for c in lines(f['geometry']): add_line(bands, c, tol=0.08)
save('plates', lines=joined(bands), spots=spots([middle(f['geometry']) for f in plates]))

# earthquakes of magnitude 6 and above
quakes = list(csv.DictReader((DATA / 'usgs' / 'quakes-m6-since-1976.csv').open(encoding='utf-8')))
def where(q): return (float(q['longitude']), float(q['latitude']))
big = [q for q in quakes if float(q['mag']) >= 8]
labels = []
for year, text, side_of in (('2004', 'Sumatra 2004, 9.1', None), ('2011', 'Japan 2011, 9.1', None), ('2010', 'Chile 2010, 8.8', None)):
    q = max((q for q in quakes if q['time'].startswith(year)), key=lambda q: float(q['mag']))
    labels.append([*[round(v, 1) for v in project(*where(q))], text])
save('quakes', dots=[{'r': 0.9, 'd': dot_bands([where(q) for q in quakes if float(q['mag']) < 7])},
                     {'r': 2.1, 'd': dot_bands([where(q) for q in quakes if 7 <= float(q['mag']) < 8])},
                     {'r': 5, 'd': dot_bands([where(q) for q in big]), 'ping': [[round(v, 1) for v in project(*where(q))] for q in big]}],
     labels=labels, spots=spots([where(q) for q in sorted(quakes, key=lambda q: -float(q['mag']))]), count=len(quakes))

# airports: every large airport with scheduled flights
airports = [a for a in csv.DictReader((DATA / 'ourairports' / 'airports.csv').open(encoding='utf-8'))
            if a['type'] == 'large_airport' and a['scheduled_service'] == 'yes']
at = [(float(a['longitude_deg']), float(a['latitude_deg'])) for a in airports]
save('airports', dots=[{'r': 1.5, 'd': dot_bands(at)}], count=len(at))

# seaports and cities
ports = [tuple(f['geometry']['coordinates'][:2]) for f in earth('ports')]
save('ports', dots=[{'r': 1.4, 'd': dot_bands(ports)}], count=len(ports))
cities = [tuple(f['geometry']['coordinates'][:2]) for f in earth('populated_places_simple') if (f['properties']['pop_max'] or 0) >= 1_000_000]
save('cities', dots=[{'r': 1.6, 'd': dot_bands(cities)}], count=len(cities))

# rainforest: dense dark green between the tropics in the satellite picture, as a mask in the map projection
src = Image.open(ROOT / 'elsewhen' / 'media' / 'earth-day.jpg').convert('RGB').filter(ImageFilter.MedianFilter(5))
rgb = np.asarray(src, dtype=np.float32); sh, sw = rgb.shape[:2]
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
lat = 90 - (np.arange(sh) + 0.5) / sh * 180
forest = (g > r * 1.18) & (g > b * 1.5) & (g > 20) & (g < 64) & (r < 52)
mask = np.asarray(Image.fromarray((forest * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), dtype=np.float32)
mask = mask * np.clip((27 - np.abs(lat)) / 7, 0, 1)[:, None]  # fade out beyond the tropics
width, height = 2048, round(2048 * H / W)
k = width / (2 * 0.8707 * math.pi)
x = (np.arange(width) + 0.5 - width / 2) / k
y = (height / 2 - (np.arange(height) + 0.5)) / k
phis = np.linspace(-math.pi / 2, math.pi / 2, 20001)
def ypoly(p): p2 = p * p; p4 = p2 * p2; return p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
def xpoly(p): p2 = p * p; p4 = p2 * p2; return 0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))
phi = np.interp(y, ypoly(phis), phis, left=np.nan, right=np.nan)
lam = x[None, :] / xpoly(phi)[:, None]
inside = np.isfinite(lam) & (np.abs(lam) <= math.pi)
u = np.clip(((np.nan_to_num(lam) / (2 * math.pi) + 0.5) * sw).astype(int), 0, sw - 1)
v = np.clip(((0.5 - np.nan_to_num(phi) / math.pi) * sh).astype(int), 0, sh - 1)
picked = np.where(inside, mask[v[:, None], u], 0)
picked = np.clip((picked - 80) * 2.6, 0, 255).astype(np.uint8)
Image.fromarray(picked).save(OUT / 'rainforest.png', optimize=True)
where_green = [(-62, -4), (22, 0), (114, 1), (141, -5), (-75, -6), (102, 0), (12, -1), (-86, 13), (-55, -8), (26, 1), (-66, 3), (49, -17)]
save('rainforest', spots=spots(where_green))
print('rainforest.png', (OUT / 'rainforest.png').stat().st_size // 1024, 'KB')
