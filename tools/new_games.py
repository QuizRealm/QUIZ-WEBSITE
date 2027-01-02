"""Game pages added from January 2027. Each game is one entry in site/new-games.json plus
its words in site/game-pages/<slug>.txt (the same small markup as tools/play_pages.py).
Also turns site/list-games/*.txt into the data files the two list games load."""
import json, re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAMES = json.loads((ROOT / 'site/new-games.json').read_text(encoding='utf-8'))

def top10_lists():
    lists = []
    for line in (ROOT / 'site/list-games/top10.txt').read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('# '): continue
        if line.startswith('=== '):
            key, group, title, hint, basis = [p.strip() for p in line[4:].split('|')]
            lists.append({'id': key, 'group': group, 'title': title, 'hint': hint, 'basis': basis, 'rows': [], 'near': []})
            continue
        near = line.startswith('+ ')
        parts = [p.strip() for p in (line[2:] if near else line).split('~')]
        also = [a.strip() for a in parts[2].split(',')] if len(parts) > 2 else []
        lists[-1]['near' if near else 'rows'].append([parts[0], parts[1], also])
    for entry in lists:
        if len(entry['rows']) != 10: raise ValueError(f"{entry['id']} has {len(entry['rows'])} rows")
    if len({e['id'] for e in lists}) != len(lists): raise ValueError('Repeated list id')
    return lists

def answer_boards():
    boards = []
    for line in (ROOT / 'site/list-games/answers.txt').read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('# '): continue
        if line.startswith('? '):
            boards.append({'q': line[2:], 'answers': []}); continue
        answer, points, also = [p.strip() for p in line.split('|')]
        boards[-1]['answers'].append([answer, int(points), [a.strip() for a in also.split(',')]])
    for board in boards:
        points = [a[1] for a in board['answers']]
        if not 5 <= len(points) <= 7 or sum(points) > 100 or points != sorted(points, reverse=True):
            raise ValueError('Check the points for: ' + board['q'])
    return boards

def write_data():
    compact = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    lists, boards = top10_lists(), answer_boards()
    for name, text in (('top10-data.js', 'window.TOP10_LISTS=[\n' + ',\n'.join(map(compact, lists)) + '\n];\n'),
                       ('answers-data.js', 'window.ANSWER_BOARDS=[\n' + ',\n'.join(map(compact, boards)) + '\n];\n')):
        path = ROOT / 'assets' / name
        if not path.exists() or path.read_text(encoding='utf-8') != text:
            path.write_text(text, encoding='utf-8', newline='\n')
    return lists, boards

def add_to_catalog(catalog):
    known = {g['url'] for g in catalog}
    for game in GAMES:
        url = game['slug'] + '.html'
        if url in known: raise ValueError('Repeated game ' + url)
        catalog.append({'title': game['title'], 'url': url, 'kind': game['kind'], 'tags': game['tags'], 'time': game['time'],
                        'description': game['description'], 'image': f"assets/{game['slug']}.svg"})

def build_new_games(catalog, page, card):
    from play_pages import render
    lists, boards = write_data()
    add_to_catalog(catalog)
    entries = {g['url']: g for g in catalog}
    for game in GAMES:
        url = game['slug'] + '.html'
        text = (ROOT / 'site/game-pages' / (game['slug'] + '.txt')).read_text(encoding='utf-8')
        notes = render([l.strip() for l in text.splitlines() if l.strip()])
        notes = notes.replace('<p>%LISTS%</p>', '<ul class="ng-lists">' + ''.join(f'<li><a href="/{url}?list={e["id"]}" rel="nofollow">{escape(e["title"])}</a></li>' for e in lists) + '</ul>')
        notes = notes.replace('<p>%BOARDS%</p>', '<ul class="ng-lists">' + ''.join(f'<li>{escape(b["q"])}</li>' for b in boards[::3]) + '</ul>')
        if re.search(r'%[A-Z]+%', notes): raise ValueError('Unfilled marker in ' + url)
        more = ''.join(card(entries[slug + '.html'], i) for i, slug in enumerate(game['next']))
        body = (f'<header class="r-page-head"><span class="r-eyebrow">{escape(game["eyebrow"])}</span><h1>{escape(game["heading"])}</h1><p>{escape(game["intro"])}</p></header>'
                f'<div id="{game["app"]}" data-new-game="{game["slug"]}"><p>Loading…</p><noscript>Turn on JavaScript to play. The guide below works without it.</noscript></div>'
                f'<section class="r-prose r-section">{notes}</section>'
                f'<section class="r-section"><div class="r-section-heading"><h2>Try another game</h2><a href="/arcade.html" class="r-text-link">All arcade games →</a></div><div class="r-grid">{more}</div></section>')
        share = f"assets/share-{game['slug']}.jpg"
        page(url, game['page_title'], game['meta'], body, scripts=game['scripts'], **({'image': share} if (ROOT / share).is_file() else {}))

DAILY = [('ten', 'quiz.html?category=mixed&amp;mode=daily', 'assets/thumbs/brain.webp', 'The Daily Ten', 'Ten trivia questions, no clock'),
         ('top', 'name-the-top-10.html', 'assets/name-the-top-10.svg', 'Name the Top 10', 'Fill in the whole list'),
         ('country', 'guess-the-country.html', 'assets/guess-the-country.svg', 'Guess the Country', 'One outline, six guesses'),
         ('sudoku', 'sudoku.html?play=daily', 'assets/sudoku.svg', 'Daily Sudoku', 'The same medium grid for everyone'),
         ('words', 'word-search.html?play=daily', 'assets/word-search.svg', 'Daily Word Search', 'Twelve words, a new theme each day')]

def build_daily_games(page):
    from play_pages import render
    from daily_subjects import cards as subject_cards
    text = (ROOT / 'site/game-pages/daily-games.txt').read_text(encoding='utf-8')
    cards = ''.join(f'<a href="/{url}" data-g="{key}"><img src="/{image}" alt="" width="96" height="64"><span><h2>{name}</h2><p>{about}</p><em>Not played yet</em></span><b>Play</b></a>' for key, url, image, name, about in DAILY)
    body = ('<header class="r-page-head"><span class="r-eyebrow">New every day</span><h1>Daily games</h1><p>Five puzzles, the same for everyone, new at midnight UTC.</p></header>'
            f'<div id="daily-app"><p class="dg-date">Today</p><div class="dg-sum"></div><div class="dg-list">{cards}</div><button type="button" class="r-button secondary" id="dg-share" hidden>Share today’s result</button><p id="dg-said" role="status"></p></div>'
            f'<section class="r-section"><h2>Ten questions on your subject</h2><p>Each of these has ten new questions every day.</p>{subject_cards()}</section>'
            f'<section class="r-prose r-section">{render([l.strip() for l in text.splitlines() if l.strip()])}</section>')
    page('daily-games.html', 'Daily Games: 5 Free Puzzles, New Every Day | TheQuizRealm', 'Five free daily games in one place: ten trivia questions, a top 10 list, a mystery country, a sudoku and a word search. New every day, with a streak.', body, scripts=['assets/daily-games.js'])

if __name__ == '__main__':
    lists, boards = write_data()
    print(len(lists), 'lists,', len(boards), 'boards')
