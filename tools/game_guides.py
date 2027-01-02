"""Fuller guides under older games. site/game-guides/<page>.txt uses the play_pages markup.
An optional first line "title: ..." also sets the page title. Runs last, so a full rebuild keeps both."""
import html, re
from pathlib import Path
from play_pages import render

ROOT = Path(__file__).resolve().parents[1]

def build_game_guides():
    for source in sorted((ROOT / 'site/game-guides').glob('*.txt')):
        path = ROOT / (source.stem + '.html'); page = path.read_text(encoding='utf-8')
        lines = [l.strip() for l in source.read_text(encoding='utf-8').splitlines() if l.strip()]
        if lines[0].startswith('title: '):
            title = html.escape(lines.pop(0)[7:])
            page = re.sub(r'(<title[^>]*>).*?(</title>)', lambda m: m[1] + title + m[2], page, count=1, flags=re.S)
            page = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + title, page, count=1)
        block = f'<!--gameguide--><section class="r-prose r-section qr-guide">{render(lines)}</section><!--/gameguide-->'
        page = re.sub(r'<!--gameguide-->.*?<!--/gameguide-->', '', page, flags=re.S)
        anchor = '<nav class="r-related"' if '<nav class="r-related"' in page else '<quiz-footer'
        assert anchor in page, path.name
        page = page.replace(anchor, block + anchor, 1)
        if path.read_text(encoding='utf-8') != page: path.write_text(page, encoding='utf-8', newline='\n')
