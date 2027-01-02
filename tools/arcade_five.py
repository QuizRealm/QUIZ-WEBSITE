"""Static game pages. Keep the guides available without JavaScript."""
from pathlib import Path
from html import escape
import json
import re

ROOT = Path(__file__).resolve().parents[1]

def build_arcade_five(catalog, page, card):
    games = json.loads((ROOT/'site/arcade-five.json').read_text(encoding='utf-8'))
    for g in games:
        slug = g['slug']
        g.update(url=slug+'.html', image='assets/'+slug+'.svg', time='2–5 min', arcade_launch=True)
        if any(other['url'] == g['url'] for other in catalog):
            raise ValueError(slug)
        catalog.append(g)
    for g in games:
        slug = g['slug']
        source = (ROOT/'site/arcade-guides'/(slug+'.md')).read_text(encoding='utf-8')
        sections, nav = [], []
        for i, part in enumerate(source.strip().split('## ')[1:], 1):
            heading, body = part.strip().split('\n', 1)
            nav.append(f'<a href="#tip-{i}">{escape(heading)}</a>')
            sections.append(f'<h3 id="tip-{i}">{escape(heading)}</h3>')
            sections.extend('<p>'+escape(p.strip())+'</p>' for p in body.strip().split('\n\n'))
        if len(re.findall(r"\b[\w’'-]+\b",source)) < 1000 or not sections:
            raise ValueError('Incomplete guide for '+slug)
        others = ''.join(card(item,j) for j,item in enumerate(games) if item != g)
        title = escape(g['title'])
        body = f'''<div class="five-wrap">
        <header class="five-head"><a href="/arcade.html">‹ Arcade</a> · {escape(g['subtitle'])}
        <h1>{title}</h1></header>
        <div id="play-five" data-game="{slug}" data-title="{title}" role="region" aria-label="{title}" tabindex="-1">
        <img src="/{g['image']}" width="560" height="280" alt="">
        <noscript>Enable JavaScript to play. The guide is available below.</noscript></div>
        <details class="five-help"><summary>How to play</summary><p>{escape(g['instructions'])}</p></details>
        <article class="r-prose five-guide"><h2>{title} strategy guide</h2>
        <nav aria-label="Guide sections">{''.join(nav)}</nav>{''.join(sections)}
        <a href="#play-five">Back to {title} ↑</a></article></div>
        <section class="r-section"><div class="r-section-heading"><h2>Try another game</h2>
        <a href="/arcade.html">All arcade games →</a></div><div class="r-grid">{others}</div></section>'''
        scripts = ['assets/arcade-five.js']
        if slug in ('the-witness-board','glassworks'):
            scripts = ['assets/duo-levels.js','assets/arcade-duo.js']
        if slug in ('tiny-metro','arrow-exodus'):
            scripts = ['assets/route-levels.js','assets/arcade-routes.js']
        if slug in ('magnet-factory','traffic-conductor'):
            scripts = ['assets/shift-levels.js','assets/shift-rules.js','assets/arcade-shifts.js']
        if slug in ('rush-hour-escape','deep-orbit'):
            data = 'rush-levels' if slug=='rush-hour-escape' else 'orbit-levels'
            scripts = ['assets/'+data+'.js','assets/flight-rules.js','assets/arcade-flight.js']
        page(g['url'],g['title']+' – '+g['subtitle']+' | TheQuizRealm',g['description']+' Play free and explore worked examples and strategy tips.',body,scripts=scripts)
