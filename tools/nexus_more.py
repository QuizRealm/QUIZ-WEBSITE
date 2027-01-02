"""Add the hand-written puzzles in site/nexus-more.txt to site/nexus-puzzles.json. Safe to run again: python tools/nexus_more.py"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FILE = ROOT / 'site/nexus-puzzles.json'; FIRST = 951
puzzles = [p for p in json.loads(FILE.read_text(encoding='utf-8')) if p['id'] < FIRST]; seen = {frozenset(w for g in p['groups'] for w in g['items']) for p in puzzles}
for number, line in enumerate(l.strip() for l in (ROOT / 'site/nexus-more.txt').read_text(encoding='utf-8').splitlines() if l.strip() and not l.startswith('#')):
    groups = [(c.strip(), [w.strip() for w in words.split(',')]) for c, words in (part.split('=') for part in line.split('|'))]
    words = [w for _, g in groups for w in g]
    assert len(groups) == 4 and all(len(g) == 4 for _, g in groups), line
    double = {w for w in words if words.count(w) > 1}; assert not double, (double, line)
    assert len({c for c, _ in groups}) == 4 and max(map(len, words)) <= 12, (max(words, key=len), line)
    assert frozenset(words) not in seen, line
    seen.add(frozenset(words)); puzzles.append({'id': FIRST + number, 'groups': [{'category': c, 'items': g, 'level': i} for i, (c, g) in enumerate(groups)]})
FILE.write_text('[\n' + ',\n'.join(json.dumps(p, ensure_ascii=False) for p in puzzles) + '\n]\n', encoding='utf-8', newline='\n')
print(len(puzzles), 'puzzles')
