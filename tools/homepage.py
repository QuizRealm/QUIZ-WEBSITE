"""Static, crawlable game shelves with progressive carousel controls."""
from html import escape
import json
from pathlib import Path


def build_home(catalog, card, page):
    root=Path(__file__).resolve().parents[1]
    content=json.loads((root/'site/home.json').read_text(encoding='utf-8'))
    by_url={game['url']:game for game in catalog}
    body='''<section class="spotlight" aria-label="Start here">
      <div class="scene">
        <img alt="" src="/assets/game-night.webp" width="1200" height="800" fetchpriority="high">
        <div class="feature-copy">
          <h1>Trivia for two people and one phone</h1>
          <p>Pass the phone, answer five questions each, and see who wins. Free. No app. No sign-up.</p>
          <div class="feature-actions"><a class="start" href="/duel.html">Start a duel</a><a href="/duel-games.html">All two-player games</a></div>
        </div>
      </div>
    </section>
    <nav class="play-modes" aria-label="More ways to play">
      <a href="/group-hub.html"><b aria-hidden="true">AB</b><div><strong>Trivia Night</strong><span>Host a group with a room code</span></div></a>
      <a href="/quiz.html?category=mixed&amp;mode=daily" aria-label="Play the Daily Ten"><b aria-hidden="true">10</b><div><strong>Daily Ten</strong><span>Ten new questions every day</span></div></a>
      <a href="/orbital-game.html"><b aria-hidden="true">?</b><div><strong>Mystery Maps</strong><span>Can you tell what each map shows?</span></div></a>
    </nav>'''
    mixed={'url':'quiz.html?category=mixed','title':'Mixed Trivia','kind':'trivia','section':'Solo','time':'3 min','image':'assets/brain.png','description':'Ten questions on surprise topics.'}
    def shelf(slug,title,url,label,games):
        cards=''.join(card(g,i) for i,g in enumerate(games))
        return f'''<section class="showroom home-{slug}" id="{slug}" aria-labelledby="{slug}-title">
          <div class="row-title"><h2 id="{slug}-title">{escape(title)}</h2><a href="{escape(url)}">{escape(label)}</a></div>
          <div class="game-row">{cards}</div></section>'''

    for section in content['sections']:
        games=[mixed if url==mixed['url'] else by_url[url] for url in section['games']]
        body+=shelf(section['id'],section['title'],section['link'],section['linkLabel'],games)
    body+='''<section class="showroom" id="collections" aria-labelledby="collections-title">
      <div class="row-title"><h2 id="collections-title">Pick a theme</h2><a href="/directory.html#collections">All themes</a></div>
      <div class="hub-row">'''
    for item in content['collections']:
        body+=f'''<a href="/{item['url']}" title="{escape(item['description'])}">
          <img src="/{item['image']}" alt="" width="621" height="412" loading="lazy">
          <strong>{escape(item['label'])}</strong></a>'''
    body+='</div></section>'
    body+=f'<p class="home-all"><a class="r-button secondary" href="/categories.html?show=all">See all {len(catalog)} games</a></p>'
    body+='''<section class="showroom"><div class="row-title"><h2>Game night guides</h2><a href="/game-guides.html">All guides</a></div>
      <div class="night-guides">
        <a href="/best-2-player-trivia-games.html">Pick a two-player game <span>→</span></a>
        <a href="/host-a-better-quiz-night.html">Host a quiz night <span>→</span></a>
        <a href="/family-game-night-trivia-games.html">Play with the whole family <span>→</span></a>
      </div></section>'''
    page('index.html','TheQuizRealm — Free 2-Player Trivia and Daily Quizzes',
         'Play trivia with someone on one phone, host a trivia night with a room code, or try ten new questions a day. Free, with no app and no sign-up.',body,theme='home',image='assets/share-home.jpg')
