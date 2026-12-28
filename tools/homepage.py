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
        <p>Pass the phone. Five questions each. Who will win?</p>
        <div class="r-actions"><a class="r-button go" href="/duel.html">Play now</a><a class="r-button secondary" href="/group-hub.html">Host or join a room</a></div>
      </div>
      <img class="night-hero-art" alt="" src="/assets/game-night.webp" width="1200" height="800" fetchpriority="high">
    </section>
    <nav class="night-ways" aria-label="Find a game">
      <a href="/categories.html?filter=trivia"><b aria-hidden="true">?</b>Solo trivia</a>
      <a href="/arcade.html"><b aria-hidden="true">✜</b>Word &amp; logic</a>
      <a class="home-duels" href="/duel-games.html"><b aria-hidden="true">VS</b>Duel games</a>
      <a href="/quiz.html?category=mixed&amp;mode=daily" aria-label="Play the Daily Ten"><b aria-hidden="true">10</b>Daily Ten</a>
    </nav>'''
    # GA4 page views, Nov 29–Dec 26, 2026. Skip hubs that only launch another screen and player/host setup URLs.
    mixed='quiz.html?category=mixed'
    popular=[
        {**by_url['duel.html'],'section':'Two players','title':'Trivia Duel','description':'Take turns on one phone.'},
        {'url':mixed,'title':'Mixed Trivia','kind':'trivia','section':'Solo','time':'3 min','image':'assets/brain.png','description':'Ten questions on surprise topics.'},
        {**by_url['group-hub.html'],'section':'Group play','title':'Trivia Night','description':'Join friends with a room code.'},
        {**by_url['which-came-first.html'],'section':'History','description':'Pick the earlier event.'},
    ]
    body+=f'''<section class="night-shelf home-popular" aria-labelledby="popular-title">
        <div class="night-head"><h2 id="popular-title">Popular games</h2><a href="/categories.html?show=all" aria-label="See more games">See more <span aria-hidden="true">→</span></a></div>
        <div class="r-grid">{''.join(card(g,i) for i,g in enumerate(popular))}</div>
    </section>
    <aside class="home-duel-pick"><span aria-hidden="true">VS</span><div><h2>Playing head to head?</h2><p>Race on a split screen or take turns on one phone.</p></div><a class="r-button" href="/duel-games.html">All duel games →</a></aside>
    <details class="home-fold"><summary>Browse by game type</summary><div class="home-genres">'''
    for section in content['sections']:
        games=[by_url[url] for url in section['games']]
        title=escape(section['title'])
        slug=section['id']
        if slug=='quick-games':
            games=[g for g in catalog if g.get('new_game')][:2]+games
        links=''.join(f'<a href="/{escape(g["url"])}">{escape(g["title"])}</a>' for g in games)
        body+=f'''<section id="{slug}"><h3>{title}</h3>{links}
          <a href="{escape(section['link'])}">{escape(section['linkLabel'])} →</a></section>'''
    body+='''</div></details><details class="home-fold"><summary>Explore by topic</summary>'''
    body+='''<section class="night-shelf" id="collections" aria-labelledby="collections-title">
    <div class="night-head"><h2 id="collections-title">Collections</h2><a href="/directory.html#collections">All topics →</a></div>
    <div class="night-topics">'''
    for item in content['collections']:
        thumb='assets/thumbs/'+Path(item['image']).stem+'.webp'
        image=thumb if (root/thumb).is_file() else item['image']
        body+=f'''<a href="/{item['url']}"><img src="/{image}" alt="" width="90" height="78" loading="lazy"><div><strong>{escape(item['label'])}</strong><p>{escape(item['description'])}</p></div></a>'''
    body+='''</div></section></details>
    <details class="home-fold"><summary>Game night guides</summary><section class="night-shelf"><div class="night-head"><h2>Plan your next game</h2><a href="/game-guides.html">All guides →</a></div>
      <div class="night-guides">
        <a href="/best-2-player-trivia-games.html">Pick a two-player game <span>→</span></a>
        <a href="/host-a-better-quiz-night.html">Host a quiz night <span>→</span></a>
        <a href="/family-game-night-trivia-games.html">Play with the whole family <span>→</span></a>
      </div></section></details>'''
    page('index.html','TheQuizRealm — Free Trivia, Word Games & Daily Puzzles',
         'Play trivia with friends, host a family game night or try a solo word puzzle. Free browser games with no sign-up required.',body,theme='home')
