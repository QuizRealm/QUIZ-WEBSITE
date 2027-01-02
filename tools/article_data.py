"""Article pages say what they are, who made them and when: as data in the head, and as one line under the text.

The dates live in site/article-dates.json: [first published, last changed, digest of the page's own text].
They were taken from the site's history (tools/article_dates_from_history.py). From then on a page gets a new
"updated" date only when its own text changes. Runs at the end of tools/rebuild_site.py, before the sitemap."""
import hashlib, html, json, re
from datetime import date
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
DOMAIN = 'https://thequizrealm.com'
DATES = ROOT / 'site/article-dates.json'
ORG = {'@type': 'Organization', '@id': DOMAIN + '/#organization', 'name': 'TheQuizRealm', 'url': DOMAIN + '/', 'logo': {'@type': 'ImageObject', 'url': DOMAIN + '/android-chrome-512x512.png', 'width': 512, 'height': 512}}
# pages shown as reading that are really a game, a test or a list of links
NOT = {'vault-hub', 'syria-cultural-funnel', 'real-player-analysis', 'the-knowledge-vault', 'global-football-and-world-cup-hub', 'couples-compatibility-test'}
ALSO = '''article-brain-schedule article-roommate article-science-of-speed article-visual-vs-text-brain best-pakistani-dramas-to-binge best-starting-words-five-letter-games
games-for-a-work-break hard-hangman-words host-a-better-quiz-night how-i-met-your-mother-trivia-questions how-progress-works how-to-play-nexus-grid how-to-solve-crosswords how-to-solve-nonograms
how-to-win-dots-and-boxes lights-out-puzzle-solution memory-techniques-that-work mental-math-tricks number-guessing-game-strategy psychology-of-trivia-and-gaming social-quiz-guide
top-5-group-trivia-games-2025 tower-of-hanoi-solution tv-trivia-night what-a-game-score-means word-ladder-guide
5-minute-games anagram-and-spelling-games brain-games-for-seniors classroom-brain-break-games color-games-online free-brain-games-for-adults free-logic-puzzles-online free-math-games-online
free-strategy-games-online free-word-games-online games-like-wordle games-to-play-on-your-phone games-to-play-when-bored indoor-date-night-games-for-couples memory-games-online no-download-games
reaction-time-games relaxing-games-online single-player-games-online'''.split()

def articles(indexed):
    """indexed: file names in the sitemap"""
    import sys; sys.path.insert(0, str(ROOT / 'tools'))
    from question_pages import load
    lists = {p['file'] for p in load()}
    names = {f for f in indexed if 'data-qr-view="reading"' in (ROOT / f).read_text(encoding='utf-8')} | (lists & set(indexed)) | {a + '.html' for a in ALSO}
    gone = {a for a in ALSO if a + '.html' not in indexed}; assert not gone, ('not in the sitemap', gone)
    return sorted(n for n in names if n[:-5] not in NOT)

def own_words(text):
    """the page's own text: no header, footer, menus, suggestion links or date line"""
    text = re.sub(r'(?is)<!--.*?-->|<(script|style|svg|quiz-header|quiz-home-header|quiz-footer|nav)\b.*?</\1>|<p class="qr-dates">.*?</p>|<ul class="qp-more.*?</ul>', ' ', text)
    body = re.search(r'(?is)<body\b.*', text)
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', body[0] if body else text)).split())

digest = lambda text: hashlib.sha256(own_words(text).encode('utf-8')).hexdigest()[:16]
MONTHS = 'January February March April May June July August September October November December'.split()
def spoken(day): y, m, d = day.split('-'); return f'{int(d)} {MONTHS[int(m) - 1]} {y}'
def script(data): return '<script type="application/ld+json" data-made="article-data">' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + '</script>'
def meta(text, pattern): m = re.search(pattern, text, re.S); return html.unescape(m[1]).strip() if m else ''

def strip(text):
    text = re.sub(r'<script type="application/ld\+json" data-made="article-data">.*?</script>', '', text, flags=re.S)
    return re.sub(r'\n?<p class="qr-dates">.*?</p>', '', text, flags=re.S)

def add_article(name, text, published, modified):
    url = DOMAIN + '/' + name; title = re.sub(r'\s*\|\s*TheQuizRealm\s*$', '', meta(text, r'<title[^>]*>(.*?)</title>'))
    data = {'@context': 'https://schema.org', '@type': 'Article', 'headline': title[:110], 'description': meta(text, r'<meta name="description" content="([^"]*)"'), 'url': url, 'mainEntityOfPage': {'@type': 'WebPage', '@id': url},
            'image': meta(text, r'<meta property="og:image" content="([^"]*)"') or ORG['logo']['url'], 'datePublished': published, 'dateModified': modified, 'inLanguage': 'en', 'isAccessibleForFree': True,
            'author': {'@type': 'Organization', 'name': 'TheQuizRealm', 'url': DOMAIN + '/about.html'}, 'publisher': ORG}
    # generated pages carry a plain WebPage note, which this replaces
    text = re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "WebPage".*?</script>', '', text, count=1, flags=re.S)
    text = text.replace('</head>', script(data) + '</head>', 1)
    line = f'<p class="qr-dates">By <a href="/about.html">TheQuizRealm</a> · Published <time datetime="{published}">{spoken(published)}</time>' + (f' · Updated <time datetime="{modified}">{spoken(modified)}</time>' if modified != published else '') + '</p>'
    at = text.rindex('</main>') + 7
    return text[:at] + '\n' + line + text[at:]

def build():
    from sitemap import inventory
    from urllib.parse import unquote, urlsplit
    indexed = {unquote(urlsplit(u).path).lstrip('/') or 'index.html' for u in inventory(ROOT)[0]}
    known = json.loads(DATES.read_text(encoding='utf-8')) if DATES.exists() else {}; today = date.today().isoformat(); names = articles(indexed); out = {}
    for name in names:
        path = ROOT / name; text = strip(path.read_text(encoding='utf-8')); now = digest(text); old = known.get(name)
        published, modified = (old[0], old[1] if old[2] == now else today) if old else (today, today)
        out[name] = [published, modified, now]; path.write_text(add_article(name, text, published, modified), encoding='utf-8', newline='\n')
    DATES.write_text(json.dumps(out, separators=(',', ':')).replace('],', '],\n') + '\n', encoding='utf-8', newline='\n')
    # the site itself, and its questions and answers
    path = ROOT / 'index.html'; text = strip(path.read_text(encoding='utf-8'))
    site = {'@context': 'https://schema.org', '@graph': [{**ORG, 'description': 'An independently maintained collection of free browser games: trivia, word games, puzzles and quizzes for two or more people.', 'contactPoint': {'@type': 'ContactPoint', 'contactType': 'customer support', 'url': DOMAIN + '/contact.html'}},
            {'@type': 'WebSite', '@id': DOMAIN + '/#website', 'name': 'TheQuizRealm', 'url': DOMAIN + '/', 'inLanguage': 'en', 'publisher': {'@id': ORG['@id']}}]}
    path.write_text(text.replace('</head>', script(site) + '</head>', 1), encoding='utf-8', newline='\n')
    path = ROOT / 'FAQ.html'; text = strip(path.read_text(encoding='utf-8'))
    clean = lambda s: ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', s)).split()).replace(' .', '.').replace(' ,', ',')
    faq = [{'@type': 'Question', 'name': clean(q), 'acceptedAnswer': {'@type': 'Answer', 'text': clean(a)}} for q, a in re.findall(r'<details[^>]*><summary>(.*?)</summary>(.*?)</details>', text[text.index('<main'):text.rindex('</main>')], re.S)]
    assert faq; path.write_text(text.replace('</head>', script({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': faq}) + '</head>', 1), encoding='utf-8', newline='\n')
    return len(names)
if __name__ == '__main__': print(build(), 'article pages')
