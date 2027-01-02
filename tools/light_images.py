"""Use light WebP copies of heavy pictures on the pages.
make_copies() needs Pillow and is run by hand after adding a heavy picture: python tools/light_images.py
use_light_images() runs at the end of every rebuild and only swaps addresses. Share previews keep the original file."""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
LIST = ROOT / 'site/light-images.json'
TAG = re.compile(r'<(?:img|source|link)\b[^>]*>|url\([^)]*\)', re.I)
REF = re.compile(r'(?<![\w/.-])(/?)(assets/[\w./%-]+\.(?:png|jpe?g))(?=["\')?\s,])', re.I)

def pages():
    return [p for p in sorted(ROOT.glob('*.html')) + sorted((ROOT / 'encyclopedia').glob('*.html'))]

def swap(text, table):
    def tag(m):
        t = m[0]
        if t.lower().startswith('<link') and 'as="image"' not in t: return t   # icons stay as they are
        return REF.sub(lambda r: r[1] + table.get(r[2], r[2]), t)
    return TAG.sub(tag, text)

def use_light_images():
    table = json.loads(LIST.read_text(encoding='utf-8')); changed = 0
    for path in pages():
        old = path.read_text(encoding='utf-8', errors='surrogateescape'); new = swap(old, table)
        if new != old: path.write_text(new, encoding='utf-8', errors='surrogateescape', newline='\n'); changed += 1
    return changed

def make_copies(smallest=90_000):
    from PIL import Image
    used = set()
    for path in pages():
        for t in TAG.findall(path.read_text(encoding='utf-8', errors='ignore')): used |= {m[1] for m in REF.findall(t)}
    table = json.loads(LIST.read_text(encoding='utf-8')) if LIST.exists() else {}; before = after = 0
    (ROOT / 'assets/light').mkdir(exist_ok=True)
    for name in sorted(used):
        src = ROOT / name
        if name in table or not src.exists() or src.stat().st_size < smallest: continue
        im = Image.open(src); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if not Path(name).stem.startswith('map_') and im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        out = ROOT / 'assets/light' / (Path(name).stem + '.webp')
        im.save(out, 'WEBP', quality=80, method=4)
        if out.stat().st_size > src.stat().st_size * .7: out.unlink(); continue
        table[name] = 'assets/light/' + out.name; before += src.stat().st_size; after += out.stat().st_size
    LIST.write_text(json.dumps(table, indent=1) + '\n', encoding='utf-8', newline='\n')
    print(len(table), 'light pictures;', round(before / 1e6, 1), 'MB became', round(after / 1e6, 1), 'MB')

if __name__ == '__main__': make_copies()
