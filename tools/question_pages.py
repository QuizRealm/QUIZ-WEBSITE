"""Question pages: lists people can read aloud, with a one-at-a-time mode on top.
Content: site/question-pages/*.txt
  === slug | qa or cards | page title | meta description | heading | intro
  + duel topic                  puts a live 1v1 duel on that topic at the top
  > url | label                 a link to a matching game (repeat as needed)
  ## Round name | one line about it
  question | answer             (qa)        or one prompt per line (cards)
  %%                            everything after this is an article in the play_pages markup"""
import html, json, re
from pathlib import Path
from play_pages import render, inline

ROOT = Path(__file__).resolve().parents[1]
HUB = 'question-lists.html'

def load():
    pages = []
    for source in sorted((ROOT / 'site/question-pages').glob('*.txt')):
        page = None; notes = False
        for line in source.read_text(encoding='utf-8').splitlines():
            line = line.strip()
            if not line: continue
            if line.startswith('=== '):
                slug, kind, title, meta, heading, intro = [p.strip() for p in line[4:].split(' | ')]
                page = dict(file=slug + '.html', kind=kind, title=title, meta=meta, heading=heading, intro=intro, links=[], rounds=[], notes=[]); pages.append(page); notes = False
            elif notes: page['notes'].append(line)
            elif line == '%%': notes = True
            elif line.startswith('+ duel '): page['duel'] = line[7:].strip()
            elif line.startswith('> '): page['links'].append([p.strip() for p in line[2:].split(' | ')])
            elif line.startswith('## '):
                name, about = [p.strip() for p in (line[3:] + ' | ').split(' | ')[:2]]; page['rounds'].append([name, about, []])
            else: page['rounds'][-1][2].append([p.strip() for p in line.split(' | ')])
    for page in pages:
        seen = set()
        for name, _, items in page['rounds']:
            for item in items:
                if len(item) != (2 if page['kind'] == 'qa' else 1): raise ValueError(f"{page['file']} {name}: {item}")
                if item[0].lower() in seen: raise ValueError(f"{page['file']} repeats: {item[0]}")
                seen.add(item[0].lower())
        page['count'] = len(seen)
        for field in ('title', 'meta', 'heading', 'intro'): page[field] = page[field].replace('%N%', str(page['count']))
    return pages

# Strong pages that should point readers to the matching lists.
LINKS = {
    '100-bollywood-trivia-questions.html': ('More Bollywood quizzes', ['guess-the-bollywood-actor', 'bollywood-songs-emoji-quiz', 'funny-bollywood-quiz-with-answers', 'bollywood-emoji-quiz', '90s-bollywood-quiz', 'bollywood-songs-quiz']),
    'duel.html': ('Duels by subject, with questions to read out', ['general-knowledge-quiz-1v1', 'football-trivia-questions', 'movie-trivia-questions', 'music-trivia-questions', 'geography-trivia-questions', 'history-trivia-questions', 'science-trivia-questions', 'space-trivia-questions', 'food-trivia-questions']),
    'best-2-player-trivia-games.html': ('Questions to read out', ['general-knowledge-quiz-1v1', 'quiz-questions-for-two-people', 'which-came-first-questions-and-answers', 'funny-bollywood-quiz-with-answers']),
    'which-came-first.html': ('Read it out at a party', ['which-came-first-questions-and-answers', 'quiz-questions-for-two-people']),
    'fun-relationship-questions-couples-trivia.html': ('More questions for two', ['questions-to-ask-your-partner', 'truth-or-dare-questions-for-couples', 'this-or-that-questions', 'quiz-questions-for-two-people']),
    'would-you-rather-questions-couples.html': ('More questions for two', ['would-you-rather-questions', 'this-or-that-questions', 'truth-or-dare-questions-for-couples', 'questions-to-ask-your-partner']),
    'flirty-questions-spicy-couples-games.html': ('More questions for two', ['truth-or-dare-questions-for-couples', 'questions-to-ask-your-partner', 'this-or-that-questions']),
    'couples-trivia-games-online.html': ('More questions for two', ['quiz-questions-for-two-people', 'truth-or-dare-questions-for-couples', 'questions-to-ask-your-partner']),
    'riddles-with-answers.html': ('More to read out', ['hard-riddles-with-answers', 'which-came-first-questions-and-answers', 'true-or-false-questions']),
    'brain-teasers-with-answers.html': ('More to read out', ['hard-riddles-with-answers', 'true-or-false-questions']),
    'global-football-and-world-cup-hub.html': ('Football questions', ['world-cup-trivia-questions', 'football-trivia-questions']),
    'cabo-verde-world-cup-history-hub.html': ('Football questions', ['world-cup-trivia-questions', 'football-trivia-questions']),
    'british-sports-and-stadium-trivia.html': ('Sports questions', ['formula-1-trivia-questions', 'football-trivia-questions', 'world-cup-trivia-questions']),
    'british-comedy-quote-guesser.html': ('More television questions', ['peaky-blinders-trivia-questions', 'the-office-trivia-questions']),
    'TBBTPERSON.html': ('Now test what you know', ['big-bang-theory-trivia-questions', 'how-i-met-your-mother-trivia-questions', 'friends-tv-show-trivia-questions']),
    'friendsperson.html': ('Now test what you know', ['friends-tv-show-trivia-questions', 'how-i-met-your-mother-trivia-questions', 'big-bang-theory-trivia-questions']),
    'cricket-split-second.html': ('Cricket questions to read out', ['cricket-quiz-questions-and-answers', 'republic-day-quiz-questions-and-answers']),
    'pakistan-cricket-split-second.html': ('Cricket questions to read out', ['cricket-quiz-questions-and-answers', 'ramadan-quiz-questions-and-answers']),
    'brain-games-for-seniors.html': ('To read aloud', ['trivia-questions-for-seniors', 'funny-trivia-questions']),
    'group-hub-host-trivia-night.html': ('For your quiz night', ['quiz-team-names', 'general-knowledge-quiz-questions-and-answers', 'funny-trivia-questions']),
    'indoor-date-night-games-for-couples.html': ('Questions for two', ['valentines-day-trivia-questions', 'questions-to-ask-your-partner']),
    'long-distance-date-night-games.html': ('Questions for two', ['valentines-day-trivia-questions', 'questions-to-ask-your-partner']),
    'best-indian-house-party-games.html': ('Quizzes for the party', ['charades-ideas', 'funny-bollywood-quiz-with-answers', 'cricket-quiz-questions-and-answers', 'quiz-team-names']),
    'two-truths-trap.html': ('Play it with people', ['two-truths-and-a-lie-ideas', 'ice-breaker-questions-for-work']),
    'minigames.html': ('Words and ideas', ['drawing-game-words', 'charades-ideas']),
    'midnight-dilemmas.html': ('More choices', ['would-you-rather-questions', 'this-or-that-questions']),
    'paradox-duel.html': ('More choices', ['would-you-rather-questions', 'this-or-that-questions']),
    'how-well-do-you-know-me-couples-game.html': ('More questions for two', ['newlywed-game-questions', 'questions-to-ask-your-partner']),
    'pillow-talk-test.html': ('More questions for two', ['newlywed-game-questions', 'questions-to-ask-your-partner']),
    'article-hybrid-team-trivia.html': ('For your team', ['ice-breaker-questions-for-work', 'quiz-team-names']),
    'article-gamify-meetings.html': ('For your team', ['ice-breaker-questions-for-work', 'quiz-team-names']),
    'bollywood-frame-guesser.html': ('More Bollywood quizzes', ['guess-the-bollywood-actor', 'funny-bollywood-quiz-with-answers', 'bollywood-emoji-quiz', 'bollywood-songs-emoji-quiz']),
    'best-pakistani-dramas-to-binge.html': ('Pakistan quizzes', ['pakistan-quiz-questions-and-answers', 'ramadan-quiz-questions-and-answers']),
    'dc.html': ('Superhero questions', ['dc-trivia-questions', 'marvel-trivia-questions']),
    'quiz-batman-trivia.html': ('Superhero questions', ['dc-trivia-questions', 'marvel-trivia-questions']),
    'quiz-superman-legacy.html': ('Superhero questions', ['dc-trivia-questions', 'marvel-trivia-questions']),
    'marvel.html': ('Marvel questions', ['marvel-trivia-questions', 'dc-trivia-questions', 'true-or-false-questions']),
    'article-stranger-things-prep.html': ('More TV and film questions', ['stranger-things-trivia-questions', 'game-of-thrones-trivia-questions', 'friends-tv-show-trivia-questions', 'star-wars-trivia-questions', 'harry-potter-trivia-questions']),
    'article-office-vs-parks.html': ('Test yourself', ['the-office-trivia-questions', 'friends-tv-show-trivia-questions']),
    'tv-trivia-night.html': ('Questions for a TV night', ['friends-tv-show-trivia-questions', 'how-i-met-your-mother-trivia-questions', 'anime-trivia-questions', 'star-wars-trivia-questions', 'marvel-trivia-questions', 'harry-potter-trivia-questions']),
    'best-british-pub-trivia-games.html': ('Ready-made rounds', ['quiz-team-names', 'general-knowledge-quiz-questions-and-answers', 'true-or-false-questions', 'which-came-first-questions-and-answers']),
    'host-a-better-quiz-night.html': ('Ready-made rounds', ['quiz-team-names', 'funny-trivia-questions', 'general-knowledge-quiz-questions-and-answers', 'true-or-false-questions', 'which-came-first-questions-and-answers', 'trivia-questions-for-kids']),
    'family-game-night-trivia-games.html': ('Lists to read out', ['charades-ideas', 'drawing-game-words', 'most-likely-to-questions', 'never-have-i-ever-questions', 'this-or-that-questions', 'which-came-first-questions-and-answers']),
}

# The hub and the "more lists" links are sorted by these groups. A page that is not named here lands in the last one.
GROUPS = [
    ('Coming up', ['republic-day-quiz-questions-and-answers', 'ramadan-quiz-questions-and-answers', 'valentines-day-trivia-questions']),
    ('General knowledge', ['general-knowledge-quiz-questions-and-answers', 'general-knowledge-quiz-1v1', 'quiz-questions-for-two-people', 'true-or-false-questions', 'which-came-first-questions-and-answers', 'funny-trivia-questions', 'hard-riddles-with-answers', 'trivia-questions-for-kids', 'trivia-questions-for-teens', 'trivia-questions-for-seniors']),
    ('Friends, parties and couples', ['quiz-team-names', 'would-you-rather-questions', 'this-or-that-questions', 'most-likely-to-questions', 'never-have-i-ever-questions', 'two-truths-and-a-lie-ideas', 'charades-ideas', 'drawing-game-words', 'ice-breaker-questions-for-work', 'newlywed-game-questions', 'truth-or-dare-questions-for-couples', 'questions-to-ask-your-partner']),
    ('Bollywood, India and Pakistan', ['funny-bollywood-quiz-with-answers', 'bollywood-emoji-quiz', 'guess-the-bollywood-actor', 'bollywood-songs-emoji-quiz', 'bollywood-songs-quiz', '90s-bollywood-quiz', 'cricket-quiz-questions-and-answers', 'india-quiz-questions-and-answers', 'pakistan-quiz-questions-and-answers', 'gk-questions-for-class-1-to-8']),
    ('Subjects and sport', ['geography-trivia-questions', 'history-trivia-questions', 'science-trivia-questions', 'space-trivia-questions', 'food-trivia-questions', 'music-trivia-questions', 'movie-trivia-questions', 'football-trivia-questions', 'world-cup-trivia-questions', 'formula-1-trivia-questions']),
    ('Television and film', []),
]
def grouped(pages):
    named = {slug for _, slugs in GROUPS for slug in slugs}; by = {p['file'][:-5]: p for p in pages}
    missing = named - set(by)
    if missing: raise ValueError(f'Unknown pages in GROUPS: {missing}')
    return [(label, [by[s] for s in slugs] if slugs else [p for p in pages if p['file'][:-5] not in named]) for label, slugs in GROUPS]
def short(heading):
    heading = re.sub(r'(?i)[:?] (?:guess the movie|which film is it from\?|questions and answers)$', lambda m: '?' if m[0][0] == '?' else '', heading)
    heading = re.sub(r'(?i) questions and answers$| questions with answers$| with answers$| trivia questions$', lambda m: ' trivia' if 'trivia' in m[0].lower() else '', heading)
    return heading

def link_from_strong_pages(pages):
    names = {p['file'][:-5]: p['heading'] for p in pages}
    for file, (label, slugs) in LINKS.items():
        path = ROOT / file; text = path.read_text(encoding='utf-8')
        text = re.sub(r'<!--questionlists-->.*?<!--/questionlists-->', '', text, flags=re.S)
        block = f'<!--questionlists--><nav class="night-crosslinks" aria-label="{label}"><b>{label}:</b> ' + ''.join(f'<a href="/{s}.html">{html.escape(names[s], quote=False)}</a>' for s in slugs) + f'<a href="/{HUB}">All question lists</a></nav><!--/questionlists-->'
        assert '<quiz-footer' in text, file
        path.write_text(text.replace('<quiz-footer', block + '<quiz-footer', 1), encoding='utf-8', newline='\n')

def build(page):
    pages = load(); text = lambda s: html.escape(s, quote=False)
    for index, p in enumerate(pages):
        out = [f'<p class="r-breadcrumb"><a href="/">Home</a> / <a href="/{HUB}">Question lists</a></p><header class="qp-head"><h1>{text(p["heading"])}</h1><p>{text(p["intro"])}</p></header>',
               (f'<div class="r-game-shell" id="duel-app" data-topic="{p["duel"]}"><p>Loading the questions…</p></div><h2>One question at a time</h2>' if p.get('duel') else '') + f'<div id="cards-app" data-kind="{p["kind"]}" hidden></div>']
        if p['links']: out.append('<nav class="qp-games" aria-label="Play a game">' + ''.join(f'<a href="/{u}">{text(l)} →</a>' for u, l in p['links']) + '</nav>')
        if len(p['rounds']) > 2: out.append('<nav class="qp-jump" aria-label="Jump to a section">' + ''.join(f'<a href="#part-{i}">{text(n)}</a>' for i, (n, _, _) in enumerate(p['rounds'], 1)) + '</nav>')
        number = 0
        for i, (name, about, items) in enumerate(p['rounds'], 1):
            out.append(f'<section class="qp-round{" qp-emoji" if "emoji" in p["file"] else ""}" id="part-{i}"><h2>{text(name)}</h2>' + (f'<p>{inline(about)}</p>' if about else '') + f'<ol class="qp-list">')
            for k, item in enumerate(items, number + 1):
                out.append(f'<li><details><summary data-n="{k}">{text(item[0])}</summary><p>{text(item[1])}</p></details></li>' if p['kind'] == 'qa' else f'<li data-n="{k}">{text(item[0])}</li>')
            number += len(items); out.append('</ol></section>')
        out.append('<div class="qp-notes">' + render(p['notes']) + '</div>')
        family = next(m for _, m in grouped(pages) if p in m); at = family.index(p); near = [family[(at + step) % len(family)] for step in range(1, min(6, len(family)))]
        more = near + [q for q in (pages[(index + step * 7) % len(pages)] for step in range(1, len(pages))) if q is not p and q not in near][:8 - len(near)]
        out.append('<h2>More question lists</h2><ul class="qp-more">' + ''.join(f'<li><a href="/{m["file"]}">{text(m["heading"])}</a></li>' for m in more) + '</ul>')
        out.append('<nav class="r-related" aria-label="Explore more games"><h2>Something else to try</h2><a href="/duel.html">Trivia Duel for two</a><a href="/guess-the-top-answers.html">Guess the Top Answers</a><a href="/group-hub.html">Host a quiz</a><a href="/arcade.html">Arcade</a></nav>')
        page(p['file'], p['title'] + ' | TheQuizRealm', p['meta'], ''.join(out), scripts=(['data.js', 'assets/rounds.js', 'assets/duel-online.js', 'assets/duel.js'] if p.get('duel') else []) + ['assets/question-cards.js'], prose=True)
    if not pages: return
    hub = '<p class="r-breadcrumb"><a href="/">Home</a> / Question lists</p><h1>Question lists for quizzes, parties and couples</h1><p>Read them out at the table, print them, or go through them one at a time on your phone. The quiz lists come with answers.</p><div id="cards-app" hidden></div>'
    for label, members in grouped(pages):
        hub += f'<h2>{label}</h2><ul class="qp-more qp-hub">' + ''.join(f'<li><a href="/{p["file"]}">{text(short(p["heading"]))}<small>{p["count"]} {"questions" if p["kind"] == "qa" else "names" if "team-names" in p["file"] else "prompts"}</small></a></li>' for p in members) + '</ul>'
    hub += '<nav class="r-related" aria-label="Explore more games"><h2>Something else to try</h2><a href="/100-bollywood-trivia-questions.html">100 Bollywood trivia questions</a><a href="/duel.html">Trivia Duel for two</a><a href="/play-guides.html">Play guides</a><a href="/arcade.html">Arcade</a></nav>'
    page(HUB, 'Question Lists: Quiz Questions, Party and Couples Questions | TheQuizRealm', 'Free question lists to read out, print or play one at a time: Bollywood, which came first, true or false, truth or dare, this or that and more.', hub, prose=True)
    link_from_strong_pages(pages)
