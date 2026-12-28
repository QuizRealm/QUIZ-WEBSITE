"""Shared shelf renderer, driven by existing categories and collections."""
from html import escape
import json
from pathlib import Path


def build_home(catalog, card, page):
    root=Path(__file__).resolve().parents[1]
    content=json.loads((root/'site/home.json').read_text(encoding='utf-8'))
    by_url={game['url']:game for game in catalog}
    body='''<section class="night-hero" aria-labelledby="home-title">
      <div class="night-copy">
        <p class="night-kicker"><span aria-hidden="true">✦</span> Two-player trivia</p>
        <h1 id="home-title">Game night<br><em>starts here.</em></h1>
        <p>One screen, ten questions. Pass the phone and see who knows more.</p>
        <div class="r-actions"><a class="r-button go" href="/duel.html">Play now</a><a class="r-button secondary" href="/group-hub.html">Host or join a room</a></div>
      </div>
      <img class="night-hero-art" alt="" src="/assets/game-night.webp" width="1200" height="800" fetchpriority="high">
    </section>
    <nav class="night-ways" aria-label="Find a game">
      <a href="/categories.html?filter=trivia"><b aria-hidden="true">?</b>Solo trivia</a>
      <a href="/arcade.html"><b aria-hidden="true">✜</b>Word &amp; logic</a>
      <a href="/categories.html?filter=arcade"><b aria-hidden="true">ϟ</b>Quick games</a>
      <a href="/quiz.html?category=mixed&amp;mode=daily" aria-label="Play the Daily Ten"><b aria-hidden="true">10</b>Daily Ten</a>
    </nav>'''
    sections=sorted(content['sections'],key=lambda section:section['id']!='play-together')
    for section in sections:
        games=[by_url[url] for url in section['games']]
        title=escape(section['title'])
        slug=section['id']
        if slug=='quick-games':
            featured=[g for g in catalog if g.get('new_game')][:2]
            games=featured+games[len(featured):]
        body+=f'''<section class="night-shelf" id="{slug}" aria-labelledby="{slug}-title">
        <div class="night-head"><h2 id="{slug}-title">{title}</h2><a href="{escape(section['link'])}">{escape(section['linkLabel'])} <span aria-hidden="true">→</span></a></div>
        <div class="r-grid">{''.join(card(g,i) for i,g in enumerate(games))}</div></section>'''
        if slug=='play-together':
            body+='''<aside class="night-daily"><div><strong>Today’s Daily Ten</strong><p>Ten questions from across the library. One new round at midnight UTC.</p></div><a class="r-button" href="/daily.html">See today’s challenge →</a></aside>'''
    body+='''<section class="night-shelf" id="collections" aria-labelledby="collections-title">
    <div class="night-head"><h2 id="collections-title">Explore by topic</h2><a href="/directory.html#collections">All topics →</a></div>
    <div class="night-topics">'''
    for item in content['collections']:
        thumb='assets/thumbs/'+Path(item['image']).stem+'.webp'
        image=thumb if (root/thumb).is_file() else item['image']
        body+=f'''<a href="/{item['url']}"><img src="/{image}" alt="" width="90" height="78" loading="lazy"><div><strong>{escape(item['label'])}</strong><p>{escape(item['description'])}</p></div></a>'''
    body+='''</div></section>
    <section class="night-shelf"><div class="night-head"><h2>Game night guides</h2><a href="/game-guides.html">All guides →</a></div>
      <div class="night-guides">
        <a href="/best-2-player-trivia-games.html">Pick a two-player game <span>→</span></a>
        <a href="/host-a-better-quiz-night.html">Host a quiz night <span>→</span></a>
        <a href="/family-game-night-trivia-games.html">Play with the whole family <span>→</span></a>
      </div></section>'''
    page('index.html','TheQuizRealm — Free Trivia, Word Games & Daily Puzzles',
         'Play trivia with friends, host a family game night or try a solo word puzzle. Free browser games with no sign-up required.',body,theme='home')
