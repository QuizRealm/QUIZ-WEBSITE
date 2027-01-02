"""Check site/couple-packs.txt and write assets/packs/<game>.js. Run: python tools/couple_packs.py"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
HELP = '/* Made by tools/couple_packs.py from site/couple-packs.txt */\n' + (ROOT / 'site/fresh-pick.js').read_text(encoding='utf-8')
FORMS = {'green-flag-duel': (1, lambda p: {'trait': p[0]}), 'chemistry-sparks': (1, lambda p: {'s': p[0]}), 'midnight-dilemmas': (2, lambda p: {'a': p[0], 'b': p[1]}),
         'pillow-talk-test': (5, lambda p: {'q': p[0], 'options': p[1:]}), 'sensual-secrets': (5, lambda p: {'q': p[0], 'options': p[1:]}),
         'paradox-duel': (3, lambda p: {'premise': p[0], 'p1': p[1], 'p2': p[2]}), 'desi-red-flag-duel': (2, lambda p: {'red': p[0] == 'red', 'text': p[1]}),
         'rishta-auntie-red-flag': (2, lambda p: {'red': p[0] == 'red', 'text': p[1]}), 'pakistani-drama-guesser': (5, lambda p: {'plot': p[0], 'options': p[1:], 'correct': 0})}
packs, game = {}, None
for line in (ROOT / 'site/couple-packs.txt').read_text(encoding='utf-8').splitlines():
    if line.startswith('== '): game = line[3:].strip(); packs[game] = []; continue
    if not line.strip() or line.startswith('#'): continue
    parts = [x.strip() for x in line.split(' | ')]; size, make = FORMS[game]
    assert len(parts) == size and all(parts) and len(set(parts)) == size, line
    packs[game].append(make(parts))
(ROOT / 'assets/packs').mkdir(exist_ok=True)
for game, items in packs.items():
    assert len({json.dumps(x) for x in items}) == len(items), game
    (ROOT / f'assets/packs/{game}.js').write_text(HELP + 'window.PACK=[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in items) + '\n];\n', encoding='utf-8', newline='\n')
print({g: len(x) for g, x in packs.items()})
