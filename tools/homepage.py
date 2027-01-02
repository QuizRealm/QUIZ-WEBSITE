"""Static, crawlable game shelves with progressive carousel controls."""
from html import escape
import json
from pathlib import Path


def build_home(catalog, card, page):
    root=Path(__file__).resolve().parents[1]
    content=json.loads((root/'site/home.json').read_text(encoding='utf-8'))
    by_url={game['url']:game for game in catalog}
    body='''<h1 class="home-title">Free trivia games, quizzes and daily puzzles</h1><section class="spotlight" aria-label="Featured games" aria-roledescription="carousel">
      <div class="feature" aria-live="polite">
        <div class="scene">
          <img alt="" src="/assets/geography-feature.webp" width="1536" height="1024" fetchpriority="high">
          <div class="feature-copy">
            <span class="feature-label"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></svg>Featured quiz</span>
            <h2>World <span>Geography</span></h2>
            <p>Ten questions. How well do you know the world?</p>
            <div class="feature-actions"><a class="start" href="/quiz.html?category=geography">Play now</a><a href="/mode.html?category=geography">Game options</a></div>
          </div>
        </div>
        <div class="scene" hidden>
          <img alt="" src="/assets/game-night.webp" width="1200" height="800" loading="lazy">
          <div class="feature-copy">
            <span class="feature-label">Two players</span>
            <h2>Trivia <span>Duel</span></h2>
            <p>Pass the phone. Five questions each. Who will win?</p>
            <div class="feature-actions"><a class="start" href="/duel.html">Play now</a><a href="/duel-games.html">All duels</a></div>
          </div>
        </div>
        <div class="scene" hidden>
          <img alt="" src="/assets/hub-britain.webp" width="621" height="412" loading="lazy">
          <div class="feature-copy">
            <span class="feature-label">Featured hub</span>
            <h2>British <span>Trivia</span></h2>
            <p>Test your ear for British slang or try a geography challenge.</p>
            <div class="feature-actions"><a class="start" href="/uk-trivia-games-hub.html">Explore hub</a><a href="#collections">More hubs</a></div>
          </div>
        </div>
      </div>
      <div class="feature-controls" hidden>
        <button type="button" aria-label="Previous feature" data-step="-1"></button>
        <span aria-current="true"></span><span></span><span></span>
        <button type="button" aria-label="Next feature" data-step="1"></button>
      </div>
    </section>
    <a class="home-daily" href="/daily-games.html"><span><b>Daily games</b><small>Five new puzzles today. Keep your streak going.</small></span><i>Play today’s set <span aria-hidden="true">→</span></i></a>
    <section class="showroom" id="collections" aria-labelledby="collections-title">
      <div class="row-title"><h2 id="collections-title">Explore hubs</h2><a href="/directory.html#collections">All hubs</a></div>
      <div class="hub-row">'''
    for item in content['collections']:
        body+=f'''<a href="/{item['url']}" title="{escape(item['description'])}">
          <img src="/{item['image']}" alt="" width="621" height="412" loading="lazy">
          <strong>{escape(item['label'])}</strong></a>'''
    body+='</div></section>'
    # GA4 page views, Nov 29–Dec 26, 2026. Skip hubs that only launch another screen and player/host setup URLs.
    mixed='quiz.html?category=mixed'
    popular=[
        {**by_url['duel.html'],'section':'Two players','title':'Trivia Duel','description':'Live on two phones, or share one.'},
        {'url':mixed,'title':'Mixed Trivia','kind':'trivia','section':'Solo','time':'3 min','image':'assets/brain.png','description':'Ten questions on surprise topics.'},
        {**by_url['group-hub.html'],'section':'Group play','title':'Trivia Night','description':'Join friends with a room code.'},
        {**by_url['which-came-first.html'],'section':'History','description':'Pick the earlier event.'},
    ]
    def shelf(slug,title,url,label,games):
        cards=''.join(card(g,i) for i,g in enumerate(games))
        return f'''<section class="showroom home-{slug}" id="{slug}" aria-labelledby="{slug}-title">
          <div class="row-title"><h2 id="{slug}-title">{escape(title)}</h2><a href="{escape(url)}">{escape(label)}</a></div>
          <div class="game-row">{cards}</div></section>'''

    body+=shelf('popular','Popular games','/categories.html?show=all','See more games',popular)
    from daily_subjects import cards as daily_cards
    body+='<section class="showroom" aria-labelledby="daily-title"><div class="row-title"><h2 id="daily-title">Today’s quiz by subject</h2><a href="/daily.html">All daily quizzes</a></div>'+daily_cards()+'</section>'
    for section in content['sections']:
        games=[by_url[url] for url in section['games']]
        slug=section['id']
        body+=shelf(slug,section['title'],section['link'],section['linkLabel'],games)
    body+='''<nav class="play-modes" aria-label="More ways to play">
      <a href="/quiz.html?category=mixed&amp;mode=daily" aria-label="Play the Daily Ten"><b>10</b><div><strong>Daily Ten</strong><span>Ten fresh questions each day</span></div></a>
      <a href="/duel-games.html"><b>VS</b><div><strong>Two-player duels</strong><span>Take turns or split the screen</span></div></a>
      <a href="/group-hub.html"><b>+</b><div><strong>Game night</strong><span>Host or join a room with friends</span></div></a>
    </nav>'''
    body+='''<section class="showroom"><div class="row-title"><h2>Game night guides</h2><a href="/game-guides.html">All guides</a></div>
      <div class="night-guides">
        <a href="/best-2-player-trivia-games.html">Pick a two-player game <span>→</span></a>
        <a href="/host-a-better-quiz-night.html">Host a quiz night <span>→</span></a>
        <a href="/family-game-night-trivia-games.html">Play with the whole family <span>→</span></a>
      </div></section>'''
    page('index.html','TheQuizRealm — Free Trivia, Word Games & Daily Puzzles',
         'Play trivia with friends, host a family game night or try a solo word puzzle. Free browser games with no sign-up required.',body,scripts=['assets/showcase.js'],theme='home')
