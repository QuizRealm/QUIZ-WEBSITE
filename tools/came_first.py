"""Check site/which-came-first.txt and write assets/which-came-first.js. Run: python tools/came_first.py"""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
out, seen = [], set()
for line in (ROOT / 'site/which-came-first.txt').read_text(encoding='utf-8').splitlines():
    if not line.strip() or line.startswith('#'): continue
    part = [x.strip() for x in line.split(';', 7)]
    if len(part) != 8: raise SystemExit('Eight parts expected: ' + line)
    kind, a, ya, ea, b, yb, eb, say = part
    def when(text):
        year, _, shown = text.partition('=')
        return float(year) if '.' in year else int(year), shown or year
    (na, sa), (nb, sb) = when(ya), when(yb)
    assert na < nb, 'Wrong order: ' + line
    assert (a, b) not in seen and say[-1] in '.!"?', line
    seen.add((a, b)); out.append([kind, [a, na, sa, ea], [b, nb, sb, eb], say])
(ROOT / 'assets/which-came-first.js').write_text('/* Made by tools/came_first.py from site/which-came-first.txt */\nwindow.CAME_FIRST=[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in out) + '\n];\n', encoding='utf-8', newline='\n')
from collections import Counter
print(len(out), 'pairs', dict(Counter(x[0] for x in out)))
