"""Check site/fact-or-fiction.txt and write assets/fact-or-fiction.js. Run: python tools/fact_or_fiction.py"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
out = []
for line in (ROOT / 'site/fact-or-fiction.txt').read_text(encoding='utf-8').splitlines():
    if not line.strip() or line.startswith('#'): continue
    answer, statement, why = [x.strip() for x in line.split(' | ')]
    assert answer in 'TF' and statement[-1] in '."' and why[-1] in '."' and len(statement) <= 130, line
    out.append([statement, answer == 'T', why])
assert len({x[0] for x in out}) == len(out)
(ROOT / 'assets/fact-or-fiction.js').write_text('/* Made by tools/fact_or_fiction.py from site/fact-or-fiction.txt: [statement, true or false, explanation] */\n' + (ROOT / 'site/fresh-pick.js').read_text(encoding='utf-8') + 'window.FACTS=[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in out) + '\n];\n', encoding='utf-8', newline='\n')
print(len(out), 'statements,', sum(x[1] for x in out), 'true')
