"""Check site/which-came-first.txt (pairs) and site/came-first-items.txt (single items) and write assets/which-came-first.js.
Pictures: site/came-first-pictures.json gives each item its file name in assets/first. Run: python tools/came_first.py"""
import json
from collections import Counter
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
pics = json.loads((ROOT / 'site/came-first-pictures.json').read_text(encoding='utf-8'))
pairs, seen, items = [], set(), {}
def lines(name): return [l for l in (ROOT / 'site' / name).read_text(encoding='utf-8').splitlines() if l.strip() and not l.startswith('#')]
def when(text):
    year, _, shown = text.partition('=')
    return float(year) if '.' in year else int(year), shown or year
def item(name, text, icon, kind):
    year, shown = when(text); slug = pics.get(name); slug = slug if slug and (ROOT / f'assets/first/{slug}.webp').exists() else 0
    if name in items:      # one pair may know the month, another only the year
        old = items[name]; assert int(old[1]) == int(year), 'Two dates for ' + name
        if isinstance(year, float): old[1] = year
    else: items[name] = [name, year, shown, icon, kind, slug]
    return year
for line in lines('which-came-first.txt'):
    part = [x.strip() for x in line.split(';', 7)]
    if len(part) != 8: raise SystemExit('Eight parts expected: ' + line)
    kind, a, ya, ea, b, yb, eb, say = part
    assert item(a, ya, ea, kind) < item(b, yb, eb, kind), 'Wrong order: ' + line
    assert (a, b) not in seen and say[-1] in '.!"?', line
    seen.add((a, b)); pairs.append([kind, a, b, say])
for line in lines('came-first-items.txt'):
    kind, name, year, icon = [x.strip() for x in line.split('|')[0].split(';')]
    assert name not in items, 'Twice: ' + name
    item(name, year, icon, kind)
row = lambda l: ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in l)
(ROOT / 'assets/which-came-first.js').write_text('/* Made by tools/came_first.py from site/which-came-first.txt and site/came-first-items.txt */\nwindow.CAME_ITEMS=[\n' + row(items.values()) + '\n];\nwindow.CAME_FIRST=[\n' + row(pairs) + '\n];\n', encoding='utf-8', newline='\n')
print(len(pairs), 'pairs,', len(items), 'items,', sum(1 for x in items.values() if x[5]), 'with a picture', dict(Counter(x[4] for x in items.values())))
