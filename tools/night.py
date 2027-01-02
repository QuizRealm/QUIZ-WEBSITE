"""Shared card, presentation and social metadata helpers for all existing URLs."""
import re
from html import escape, unescape
from pathlib import Path
from urllib.parse import urlsplit
from archive import archive
from labels import plain
from game_help import help_bar

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://thequizrealm.com'
DATE_PAGES = set(('chemistry-sparks midnight-dilemmas pillow-talk-test paradox-duel dating-mirror toxic-radar-test seduction-test seduction-archetypes sensual-secrets '
                  'delusion-test ick-test green-flag-duel desi-red-flag-duel desi-couples-relationship-questions '
                  'flirty-questions-spicy-couples-games how-well-do-you-know-me-couples-game '
                  'would-you-rather-questions-couples fun-relationship-questions-couples-trivia '
                  'indoor-date-night-games-for-couples long-distance-date-night-games couples-trivia-games-online '
                  'article-seduction-archetypes article-red-flags-vs-beige-flags rishta-auntie-red-flag').split())
# Game pieces drawn with the same controls and type as the play screens.
TILES = {
    'tug-of-war-trivia':['←','→'],'trivia-auction':['3','5','8'],
    'duel':['1','VS','1'], 'minigames':['✎','?'],
    'tic-tac-toe-trivia':list('XO  XO OX'),'split-screen-trivia':['✓','×'],
    'group-hub':['A','B','C','D'],'daily':['10'],'nexus':['A','B','C','D'],
    'crossword':list('□A□CAT□T□'),'fusion-core':['4','?','2','7'],
    'two-truths-trap':['✓','×','✓'],'guess-the-top-answers':['38','?','15'],'mathsprint':['7','+','5']
}
NEW_CSS = (('id="top10-app"','list-games'),('id="answers-app"','list-games'),('id="play-new"','new-games'),('id="cards-app"','question-cards'),('id="duel-app" data-topic','round-ui'),('id="match-app"','match-quiz'),('id="daily-app"','daily-games'))
def pieces(name):
    tokens=''.join('<b>'+x+'</b>' for x in TILES[name])
    return f'<span aria-hidden="true" class="pieces pieces-{name}"><i>{tokens}</i></span>'

GUIDE_RE = re.compile(r'^(?:article-|best-|cabo-verde-|100-|british-(?:sports|music|literature)|uk-(?:food|history)|top-5-|the-(?:anti|acceleration)|history-of-|evolution-of-|family-game-night|multiplayer-brain|group-hub-host|syrian-courtyard-article|.*-guide$|.*-funnel$|.*-questions|.*-games(?:-online)?$)')
def host_options(catalog):
    return ''.join(f'<option value="{t["id"]}">{escape(t["title"].removesuffix(" Quiz"))}</option>'
                   for t in catalog if t.get('id'))

def game_card(g,i,kinds):
    url=escape(g['url'],quote=True)
    name=Path(urlsplit(g['url']).path).stem
    title=escape(g['title'])
    image=g.get('image','assets/brain.png')
    if not (ROOT/image).is_file():
        image='assets/game-night.webp'
    thumb='assets/thumbs/'+Path(image).stem+'.webp'
    if (ROOT/thumb).is_file():
        image=thumb
    art=f'<img src="/{escape(image)}" alt="" width="560" height="340" loading="lazy" decoding="async">'
    if name in TILES:
        art=pieces(name)
    if g.get('new_game'):
        art=f'<span class="pieces fresh-art fresh-{g["cover"]}" aria-hidden="true"><i>{escape(g["icon"])}</i></span>'
    kind=g['kind']
    category=escape(g.get('section') or kinds[kind])
    topic=g.get('id')
    if name in DATE_PAGES:
        kind='date'
        category='Date night'
    action='Play now'
    if g.get('time')=='Read & explore' or kind=='guide':action='Read'
    elif name.endswith('hub') or name in ('realmadridhub','syrian-courtyard'):action='Explore'
    if name=='group-hub':action='Host or join'
    if name=='daily':url='quiz.html?category=mixed&amp;mode=daily'
    extra=f'<a class="night-options" href="/mode.html?category={topic}" aria-label="Options for {title}">Options</a>' if topic else ''
    key='trivia/'+topic if topic else g['url']
    return f'''<article class="r-card" data-title="{title}" data-kind="{kind}" data-tags="{escape(g.get('tags',''))}" data-order="{i}" data-key="{escape(key)}">
    <div class="r-card-art">{art}</div><div class="r-card-copy">
    <span class="r-card-tag">{category}</span><h3>{title}</h3>
    <p>{escape(g['description'])}</p>
    <div class="r-card-meta"><a class="night-play" href="/{url}" aria-label="{action} · {title}">{action}<span aria-hidden="true"> →</span></a>{extra or '<span>'+escape(g['time'])+'</span>'}</div></div>
    <button class="night-fav" type="button" aria-label="Save {title}" title="Save to favorites" aria-pressed="false" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20 4 12C-2 5 7 0 12 6c5-6 14-1 8 6Z"/></svg></button></article>'''

def scrub(text):
    return re.sub(r'<!--night:start-->.*?<!--night:end-->', '', text, flags=re.S)

def wrap(markup):
    return '<!--night:start-->'+markup+'<!--night:end-->'

def meta_value(text, key):
    match=re.search(r'<meta\b[^>]*(?:property|name)=["\']'+re.escape(key)+r'["\'][^>]*content="([^"]*)"',text,re.I)
    return unescape(match[1]) if match else ''

def finish(name, text, catalog, collections, aliases=False):
    """Apply one versioned presentation layer after each page's existing styles."""
    text=scrub(text)
    stem=Path(name).stem
    topics=[c for c in catalog if c.get('id')]
    related=[t for t in topics if name in t['links']]
    game=next((c for c in catalog if c['url']==name),None)
    view='screen'
    if 'realm:legacy-css' in text:
        view='reading' if GUIDE_RE.match(stem) or (related and not game) else 'game'
    if stem in DATE_PAGES and (stem.endswith('games') or 'questions' in stem or 'games-online' in stem):
        view='reading'
    if view!='screen':
        text,view=archive(stem,text,view)
    text=re.sub(r'(<body\b[^>]*?) data-qr-view="[^"]+"',r'\1',text,1,flags=re.I)
    text=re.sub(r'<body\b',f'<body data-qr-view="{view}"',text,1,flags=re.I)
    if not aliases:text=plain(text)
    extras='<link rel="stylesheet" href="/assets/night.css">'
    extra_css={'index':'discovery','categories':'library','duel-games':'duel-hub','quiz':'round-ui','duel':'round-ui'}.get(stem)
    if extra_css:
        extras+=f'<link rel="stylesheet" href="/assets/{extra_css}.css">'
    if 'id="ten-game"' in text:
        extras+='<link rel="stylesheet" href="/assets/ten-games.css">'
    for marker,sheet in NEW_CSS:
        if marker in text:extras+=f'<link rel="stylesheet" href="/assets/{sheet}.css">'
    if 'id="play-five"' in text:
        extras+='<link rel="stylesheet" href="/assets/arcade-five.css">'
        if 'assets/arcade-duo.js' in text:
            extras+='<link rel="stylesheet" href="/assets/arcade-duo.css">'
        if 'assets/arcade-routes.js' in text:
            extras+='<link rel="stylesheet" href="/assets/arcade-duo.css">'
            extras+='<link rel="stylesheet" href="/assets/arcade-routes.css">'
        if 'assets/arcade-shifts.js' in text:
            extras+='<link rel="stylesheet" href="/assets/arcade-duo.css">'
            extras+='<link rel="stylesheet" href="/assets/arcade-shifts.css">'
        if 'assets/arcade-flight.js' in text:
            extras+='<link rel="stylesheet" href="/assets/arcade-duo.css">'
            extras+='<link rel="stylesheet" href="/assets/arcade-flight.css">'
    if not aliases:
        title=re.search(r'<title>(.*?)</title>',text,re.I|re.S)
        pic=(game or {}).get('image') or (related[0]['image'] if related else '')
        if name in collections:
            pic=next((c[2] for c in collections[name]['games'] if c[2] and (ROOT/c[2]).is_file()),pic)
        if not pic or not (ROOT/pic).is_file() or pic.endswith('.svg') or stem in TILES:
            # When a card uses a new illustration, retain the established OG image if present.
            pic='assets/game-night.webp'
        if stem=='index':pic='assets/geography-feature.webp'
        pic=ORIGIN+'/'+pic.lstrip('/')
        if meta_value(text,'og:image').endswith('/qr-hero-banner-1920x900.webp'):
            text=text.replace('content="'+ORIGIN+'/assets/qr-hero-banner-1920x900.webp"','content="'+pic+'"',1)
        fields={'og:title':unescape(title[1]) if title else 'TheQuizRealm','og:type':'article' if view=='reading' else 'website',
                'og:description':meta_value(text,'description'),'og:site_name':'TheQuizRealm',
                'og:url':ORIGIN+('/' if name=='index.html' else '/'+name),'og:image':pic,
                'twitter:card':'summary_large_image'}
        for key,value in fields.items():
            if not meta_value(text,key) and value:
                attr='property' if key.startswith('og:') else 'name'
                extras+=f'<meta {attr}="{key}" content="{escape(value)}">'
    text=text.replace('</head>',wrap(extras)+'</head>',1)
    if view=='game':
        guide=help_bar(stem)
        if guide:text=text.replace('</quiz-header>','</quiz-header>'+wrap(guide),1)
    if related and view=='reading':
        row=''.join(f'<a href="/quiz.html?category={t["id"]}">Play {escape(t["title"].removesuffix(" Quiz"))} →</a>' for t in related)
        text=text.replace('</quiz-header>','</quiz-header>'+wrap('<nav class="night-crosslinks" aria-label="Related trivia">'+row+'</nav>'),1)
    if stem=='couples-trivia-games-online':
        links=''.join(f'<a href="/{url}.html">{escape(url.replace("-"," ").capitalize())}</a>' for url in sorted(DATE_PAGES-{stem}) if (ROOT/(url+'.html')).exists())
        text=text.replace('<quiz-footer>',wrap('<section class="night-date" id="date-night"><h2>Date night</h2><div>'+links+'</div></section>')+'<quiz-footer>',1)
    return text
