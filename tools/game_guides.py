"""Fuller guides under older games. site/game-guides/<page>.txt uses the play_pages markup.
An optional first line "title: ..." also sets the page title. Runs last, so a full rebuild keeps both."""
import html, json, re
from pathlib import Path
from play_pages import render

ROOT = Path(__file__).resolve().parents[1]

def fit_title(title):
    """Search results cut long titles, so drop the site's name when it does not fit."""
    return re.sub(r'\s*\|\s*TheQuizRealm$', '', title) if len(title) > 65 else title

def set_title(page, title):
    title = html.escape(fit_title(title))
    page = re.sub(r'(<title[^>]*>).*?(</title>)', lambda m: m[1] + title + m[2], page, count=1, flags=re.S)
    return re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + title, page, count=1)

def build_game_guides():
    # plain titles for pages whose own title hides what they are
    for name, title in json.loads((ROOT / 'site/page-titles.json').read_text(encoding='utf-8')).items():
        path = ROOT / (name + '.html'); page = path.read_text(encoding='utf-8'); new = set_title(page, title + ' | TheQuizRealm')
        if new != page: path.write_text(new, encoding='utf-8', newline='\n')
    for name, words in json.loads((ROOT / 'site/page-descriptions.json').read_text(encoding='utf-8')).items():
        path = ROOT / (name + '.html'); page = path.read_text(encoding='utf-8'); words = html.escape(words, quote=True)
        new = re.sub(r'(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*', lambda m: m[1] + words, page)
        if new != page: path.write_text(new, encoding='utf-8', newline='\n')
    # pages with a cover of their own use it when somebody shares the link
    for name in json.loads((ROOT / 'site/page-covers.json').read_text(encoding='utf-8')):
        path = ROOT / (name + '.html'); page = path.read_text(encoding='utf-8')
        new = re.sub(r'(<meta (?:property|name)="(?:og|twitter):image" content=")[^"]*', lambda m: m[1] + f'https://thequizrealm.com/assets/share-{name}.jpg', page)
        new = re.sub(r'<meta property="og:image:(?:width|height|type)"[^>]*>', '', new)
        if new != page: path.write_text(new, encoding='utf-8', newline='\n')
    # articles of older pages, kept as plain text: site/plain-texts/<page>.txt fills the place between the two marks
    for source in sorted((ROOT / 'site/plain-texts').glob('*.txt')):
        path = ROOT / (source.stem + '.html'); page = path.read_text(encoding='utf-8')
        assert page.count('<!--plain-->') == 1, path.name
        text = render([l.strip() for l in source.read_text(encoding='utf-8').splitlines() if l.strip()])
        new = re.sub(r'<!--plain-->.*?<!--/plain-->', lambda m: f'<!--plain--><section class="r-prose r-section qr-guide qr-plain">{text}</section><!--/plain-->', page, flags=re.S)
        if new != page: path.write_text(new, encoding='utf-8', newline='\n')
    for source in sorted((ROOT / 'site/game-guides').glob('*.txt')):
        path = ROOT / (source.stem + '.html'); page = path.read_text(encoding='utf-8')
        lines = [l.strip() for l in source.read_text(encoding='utf-8').splitlines() if l.strip()]
        if lines[0].startswith('title: '):
            page = set_title(page, lines.pop(0)[7:])
        block = f'<!--gameguide--><section class="r-prose r-section qr-guide">{render(lines)}</section><!--/gameguide-->'
        page = re.sub(r'<!--gameguide-->.*?<!--/gameguide-->', '', page, flags=re.S)
        anchor = '<nav class="r-related"' if '<nav class="r-related"' in page else '<quiz-footer'
        assert anchor in page, path.name
        page = page.replace(anchor, block + anchor, 1)
        if path.read_text(encoding='utf-8') != page: path.write_text(page, encoding='utf-8', newline='\n')
