"""Build original game pages and feed the same records to the library and profile."""
import json,re
from pathlib import Path
from html import escape

ROOT=Path(__file__).resolve().parents[1]
def build_extra(catalog,page,card):
    games=json.loads((ROOT/'site/ten-games.json').read_text(encoding='utf-8-sig'))
    known={g['url'] for g in catalog}
    for i,game in enumerate(games):
        slug=game['id']
        if not re.fullmatch('[a-z][a-z0-9-]+',slug) or game['url']!=slug+'.html' or game['url'] in known:
            raise ValueError(f'Invalid game URL for {slug}')
        known.add(game['url'])
        g={k:v for k,v in game.items() if k!='id'}
        g['new_game']=True
        g['cover']=i%6
        catalog.append(g)
    picks=[g for g in catalog if g.get('new_game')]
    for i,g in enumerate(picks):
        title=escape(g['title'])
        slug=Path(g['url']).stem
        next_games=''.join(card(picks[(i+j)%len(picks)],j) for j in range(1,min(5,len(picks))))
        body=f'''<header class="r-page-head night-intro">
        <span class="r-eyebrow">Quick games · {escape(g['time'])}</span>
        <h1>{title}</h1><p>{escape(g['description'])}</p></header>
        <div class="night-how"><strong>How to play</strong><p>{escape(g['instructions'])}</p></div>
        <div id="ten-game" data-game="{slug}"><p>Loading game…</p></div>
        <section class="r-prose r-section"><h2>About {title}</h2><p>{escape(g['about'][0])}</p><h3>A tip</h3><p>{escape(g['about'][1])}</p></section>
        <section class="r-section"><div class="r-section-heading"><h2>Try another game</h2>
        <a href="/arcade.html" class="r-text-link">All quick games →</a></div>
        <div class="r-grid">{next_games}</div></section>'''
        page(g['url'],g['title']+' | TheQuizRealm',g['description']+' '+g['instructions'].split('. ')[0].rstrip('.')+'.',body,scripts=['assets/ten-games.js'])
