"""Once: read from git when each article page appeared and when its own text last really changed, and write site/article-dates.json.
A change counts when at least 12 words, or 2 percent of a short page, were added or removed."""
import json, re, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote, urlsplit
sys.path.insert(0, str(Path(__file__).parent))
from article_data import ROOT, DATES, articles, digest, own_words, strip
from sitemap import inventory
git = lambda *a, **k: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, check=True, **k).stdout
names = articles({unquote(urlsplit(u).path).lstrip('/') or 'index.html' for u in inventory(ROOT)[0]}); want = set(names); changes = defaultdict(list)
for block in git('log', '--format=@%H %ad', '--date=short', '--name-only', '--no-renames', '-m', '--first-parent').decode('utf-8', 'replace').split('@')[1:]:
    top, *files = [l for l in block.splitlines() if l.strip()]; sha, day = top.split()
    for f in files:
        if f in want: changes[f].append((sha, day))
ask = [(n, s, d) for n in names for s, d in reversed(changes[n])]
raw = git('cat-file', '--batch', input=''.join(f'{s}:{n}\n' for n, s, _ in ask).encode()); at = 0; text = {}
for n, s, d in ask:
    end = raw.index(b'\n', at); head = raw[at:end].split(); at = end + 1
    if head[-1] == b'missing': continue
    size = int(head[2]); text[n, s] = raw[at:at + size].decode('utf-8', 'replace'); at += size + 1
out = {}; per = Counter()
for n in names:
    first = last = None; before = None
    for s, d in reversed(changes[n]):
        if (n, s) not in text: continue
        words = Counter(own_words(text[n, s]).lower().split())
        if re.search(r'(?i)http-equiv="refresh"', text[n, s]) or sum(words.values()) < 60: continue      # a forwarding page is not the article yet
        if before is None: first = last = d
        elif sum(((words - before) + (before - words)).values()) >= max(12 if sum(words.values()) > 600 else 6, 1): last = d
        else: continue
        before = words
    assert first, n; out[n] = [first, last, digest(strip((ROOT / n).read_text(encoding='utf-8')))]; per[last] += 1
DATES.write_text(json.dumps(out, separators=(',', ':')).replace('],', '],\n') + '\n', encoding='utf-8', newline='\n')
print(len(out), 'pages; last changed:', dict(sorted(per.items()))); print('first:', dict(sorted(Counter(v[0][:7] for v in out.values()).items())))
