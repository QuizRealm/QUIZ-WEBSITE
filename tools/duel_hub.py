"""Curated entry points to existing games, with no second setup screen."""
from night import pieces

MATCHES = (
    ('split-screen-trivia', 'Split-Screen Trivia', 'Quick reactions',
     'Lay the phone flat between you. Race to tap true or false on your side. A wrong answer gives your rival the point.'),
    ('tic-tac-toe-trivia', 'Tic-Tac-Toe Trivia', 'Think ahead',
     'Pick a square, then answer a question to claim it. Block your rival or make a line of three to win.'),
    ('tug-of-war-trivia', 'Tug-of-War Trivia', 'Beat the clock',
     'You have ten seconds to answer. Each correct answer pulls the rope closer to your side. Pull it all the way across to win.'),
    ('trivia-auction', 'Trivia Auction', 'Talk it out',
     'How many countries could you name? Take turns raising the bid or call a bluff. The highest bidder has to prove it before time runs out.'),
    ('guess-the-top-answers', 'Guess the Top Answers', 'Say what people say',
     'Take turns guessing the most obvious answers. Run out of lives and your rival can steal the points. Play on one screen or send a link.'),
)

TOPICS = (('geography','Geography'),('food','Food'),('space','Space'),('science','Science'),
          ('history','History'),('worldcup','Football'))

def match_card(slug, title, style, text):
    if slug == 'trivia-auction':
        art = '<span class="pieces match-bids" aria-hidden="true"><i><b>3</b><b>5</b><b>8</b></i></span>'
    elif slug == 'tug-of-war-trivia':
        art = '<span class="pieces match-rope" aria-hidden="true"><i><b>←</b><b>→</b></i></span>'
    else:
        art = pieces(slug)
    return f"""<article class="match-card"><div class="match-art">{art}</div>
        <div class="match-copy"><span class="r-eyebrow">{style}</span><h3>{title}</h3>
        <p>{text}</p><a class="r-button" href="/{slug}.html{'?play=teams' if slug.startswith('guess') else ''}" aria-label="Play now · {title}">Play now <span aria-hidden="true">→</span></a></div></article>"""

def build_duel_hub(page, card, catalog):
    topics = {g.get('id') for g in catalog}
    if not all(key in topics for key,_ in TOPICS):
        raise ValueError('A topic on the two-player games page is unavailable')
    # topics that have their own page, with the duel at the top and a list of questions below
    own = {'geography':'geography-trivia-questions','food':'food-trivia-questions','space':'space-trivia-questions','science':'science-trivia-questions','history':'history-trivia-questions','worldcup':'football-trivia-questions'}
    links = ''.join(f'<a href="/{own[key]}.html">{label}</a>' if key in own else f'<a href="/duel.html?category={key}">{label}</a>' for key,label in TOPICS)
    links += '<a href="/movie-trivia-questions.html">Films</a><a href="/music-trivia-questions.html">Music</a><a href="/general-knowledge-quiz-1v1.html">General knowledge</a>'
    games = ''.join(match_card(*match) for match in MATCHES)
    body = f"""<div class="match-hub">
      <section class="match-hero" aria-labelledby="match-title">
        <div class="match-intro">
          <span class="r-eyebrow">Two players · One phone or two</span>
          <h1 id="match-title">Two-player games</h1>
          <p>Start with <strong>Trivia Duel</strong>. Send a link and play live on two phones, or pass one phone back and forth.</p>
          <a class="r-button" href="/duel.html">Play Trivia Duel <span aria-hidden="true">→</span></a>
          <a class="r-button secondary" href="/duel.html?play=online">Play on two phones</a>
        </div>
        <div class="match-art">{pieces('duel')}</div>
      </section>
      <section class="match-topics" aria-labelledby="duel-topics">
        <h2 id="duel-topics">Pick a duel topic</h2>
        <p>Choose your favorite or open Trivia Duel for all topics and the optional 15-second timer.</p>
        <div>{links}</div>
      </section>
      <section aria-labelledby="more-duels">
        <h2 id="more-duels">More ways to compete</h2>
        <div class="match-grid">{games}</div>
      </section>
      <nav class="match-next" aria-label="More ways to play">
        <a href="/quiz.html?category=mixed">Practice solo →</a>
        <a href="/group-hub.html">Host a group game →</a>
        <a href="/couples-hub.html">Date night games →</a>
      </nav>
    </div>"""
    page('duel-games.html','Two-Player Games on One Phone | TheQuizRealm',
         'Play six free two-player games on one screen. Take turns in Trivia Duel, race in Split-Screen Trivia or try a round of Trivia Auction. No app needed.',body)
