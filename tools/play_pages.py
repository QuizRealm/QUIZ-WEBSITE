"""Search-topic guide pages that link into the arcade. Content lives in site/play-pages/*.txt.

Page files use a tiny markup, one block per line:
  === slug | group | title | meta description | heading      starts a page
  ## Heading / ### Heading / - bullet / 1. numbered
  @game-slug | why this game suits the page                  a game pick
  ! question | answer                                        a puzzle with its answer hidden
  ? question | answer                                        a common question
  +++ slug                                    adds to an earlier page
Anything else is a paragraph. [words](page.html) makes a link.

Run on its own:  python tools/play_pages.py   (or through tools/rebuild_site.py)"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HUB = 'play-guides.html'
GROUPS = ['Find a game', 'Puzzles and answers', 'Strategy and technique']

GAMES = {
    'rapid': ('Rapid Fire Trivia', '⏱️', 'Sixty seconds, any topic'),
    'Splitsecond': ('Split Second', '⚡', 'Left or right, quickly'),
    'which-came-first': ('Which Came First?', '⏳', 'Two events, one choice'),
    'two-truths-trap': ('Two Truths Trap', '🤥', 'Find the lie'),
    'pakistani-drama-guesser': ('Badly Explained Pakistani Dramas', '📺', 'Guess the drama from one sentence'),
    'rishta-auntie-red-flag': ('Rishta Auntie Red Flags', '🫖', 'Judge the suitors'),
    'pakistan-quiz-questions-and-answers': ('Pakistan Quiz', '🏔️', 'Four rounds with answers'),
    'chemistry-sparks': ('Chemistry & Sparks', '✨', 'Rate it from one to ten'),
    'duel': ('Trivia Duel', '⚔️', 'Live on two phones, or on one'),
    'green-flag-duel': ('Green Flag, Red Flag', '🚩', 'Judge in secret, then compare'),
    'group-hub': ('Host a Trivia Night', '📺', 'One screen, many phones'),
    'how-well-do-you-know-me-couples-game': ('How Well Do You Know Me?', '💞', '100 questions'),
    'midnight-dilemmas': ('Midnight Dilemmas', '🌙', 'Two options, both awkward'),
    'newlywed-game-questions': ('Newlywed Game Questions', '💍', '64 questions'),
    'pillow-talk-test': ('Partner Talk', '🛋️', 'Guess your partner’s answer'),
    'questions-to-ask-your-partner': ('Questions to Ask Your Partner', '💬', 'Slower questions'),
    'sensual-secrets': ('Milestone Memories', '📷', 'Your own story as a quiz'),
    'split-screen-trivia': ('Split-Screen Trivia', '👍', 'The first thumb counts'),
    'this-or-that-questions': ('This or That', '↔️', '100 quick choices'),
    'trivia-auction': ('Trivia Auction', '🔨', 'Bid, bluff and prove it'),
    'would-you-rather-questions-couples': ('Would You Rather', '🤔', '100 cards for couples'),
    'name-the-top-10': ('Name the Top 10', '🔟', 'A new list to fill each day'),
    'guess-the-top-answers': ('Guess the Top Answers', '💬', 'Solo, teams or online'),
    'guess-the-country': ('Guess the Country', '🗺️', 'One outline, six guesses'),
    'guess-the-flag': ('Guess the Flag', '🚩', '115 world flags'),
    'sudoku': ('Sudoku', '🔢', 'Easy to expert, and a daily one'),
    'solitaire': ('Solitaire', '♠️', 'Classic Klondike'),
    'word-search': ('Word Search', '🔎', '21 themes, play or print'),
    'minesweeper': ('Minesweeper', '💣', 'The first tap is safe'),
    '2048': ('2048', '🔲', 'Join the matching tiles'),
    'four-in-a-row': ('Four in a Row', '🔴', 'Computer or two players'),
    'typing-test': ('Typing Test', '⌨️', 'Words per minute'),
    'snake': ('Snake', '🐍', 'Eat, grow, don’t crash'),
    'block-puzzle': ('Block Puzzle', '🧱', 'Clear the lines, no clock'),
    'mahjong': ('Mahjong Solitaire', '🀄', 'Every board can be solved'),
    'checkers': ('Checkers', '⛀', 'Computer or two players'),
    'tic-tac-toe': ('Tic Tac Toe', '❌', 'Classic and nine boards'),
    'brick-breaker': ('Brick Breaker', '🏓', 'Bounce, break, catch'),
    'daily': ('The Daily Ten', '📅', 'Ten new questions each day'),
    'nexus': ('Word Groups', '🔗', 'Sort sixteen words into four groups'),
    'word-ladder': ('Word Ladder', '🪜', 'Change one letter at a time'),
    'mini-crossword': ('Mini Crossword', '✏️', 'A five by five grid'),
    'crossword': ('Crossword 15×15', '📰', 'Full size themed crosswords'),
    'cryptex': ('Guess the Word', '🔐', 'Guess the five letter word'),
    'hangman': ('Hangman', '🪢', 'Letters before six mistakes'),
    'spelling': ('Spelling Bee', '🐝', 'Find the words in the tiles'),
    'alphabet-soup': ('Word Scramble', '🍲', 'Unscramble five words'),
    'word-weld': ('Compound Words', '🧩', 'Join two clues with one word'),
    'british-slang-word-ladder': ('British Slang Ladder', '☕', 'UK expressions'),
    'fusion-core': ('Color Code Breaker', '⚛️', 'Crack a colour code'),
    'memory-trail': ('Sequence Memory', '🧠', 'Repeat the growing sequence'),
    'pocket-pairs': ('Memory Match', '🃏', 'Match six hidden pairs'),
    'lumina-valley': ('Mirror Puzzle', '🪞', 'Guide light with mirrors'),
    'knot-garden': ('Untangle', '🌿', 'Untangle the threads'),
    'vektor-cyberpath-logic': ('Laser Mirrors', '🔦', 'Bounce a beam to its target'),
    'tango-logic': ('Sun and Moon Puzzle', '☀️', 'Balance suns and moons'),
    'ink-loom': ('Mini Nonogram', '🖼️', 'Small nonogram pictures'),
    'lantern-lane': ('Lights Out', '🏮', 'Light all nine lanterns'),
    'secret-summit': ('Guess the Number', '🏔️', 'Higher or lower number hunt'),
    'tower-trek': ('Tower of Hanoi', '🗼', 'Move the ring tower'),
    'sum-safari': ('Make the Total', '🦒', 'Three numbers, one total'),
    'mathsprint': ('Math Sprint', '➗', 'Sums against the clock'),
    'compass-camp': ('Find the Path', '🧭', 'Shortest route to camp'),
    'mirror-meadow': ('Mirror Drawing', '🦋', 'Reflect the tile picture'),
    'odd-one-out': ('Odd One Out', '🔍', 'Spot what breaks the rule'),
    'reaction-five': ('Reaction Time Test', '⚡', 'Test your reaction time'),
    'harbor-hop': ('Boat Docking', '⛵', 'Time your docking'),
    'color-mixer': ('Color Mixer', '🎨', 'Match a colour with RGB'),
    'chroma-shift': ('Color Flip', '🟪', 'Turn every tile one colour'),
    'honeyfall': ('Fruit Harvest', '🍓', 'Harvest fruit clusters'),
    'midnight-market': ('Spice Trader', '🏮', 'Buy low, sell high'),
    'windward': ('Wind Target', '🎯', 'Aim against the wind'),
    'pearl-descent': ('Pearl Diver', '🦪', 'Push your luck diving'),
    'brunch-rush': ('Breakfast Rush', '🥞', 'Run two burners'),
    'parcel-park': ('Dots and Boxes', '🟩', 'Dots and boxes'),
    'syria-ebla-cryptogram': ('Symbol Code Puzzle', '🏺', 'Decode ancient symbols'),
    'syria-norias-navigator': ('Water Pipes Puzzle', '💧', 'Connect the water'),
    'syria-silk-road-bazaar': ('Silk Road Trading', '🐫', 'Trade and survive the road'),
    'premier-league-legends-cryptex': ('Premier League Anagrams', '⚽', 'Name the football greats'),
    'arcadereal': ('Football Higher or Lower', '📊', 'Higher or lower football stats'),
    'interdimensional-tv': ('Interdimensional Cable', '📺', 'Cartoon channel trivia'),
    'roy-game': ('Roy: A Life Well Lived', '🕹️', 'A choose your path story'),
}

def load():
    pages = []
    for source in sorted((ROOT / 'site' / 'play-pages').glob('*.txt')):
        for line in source.read_text(encoding='utf-8').splitlines():
            line = line.strip()
            if line.startswith('=== '):
                slug, group, title, description, heading = [p.strip() for p in line[4:].split('|')]
                pages.append({'file': slug + '.html', 'group': int(group), 'title': title, 'description': description, 'heading': heading, 'lines': []})
                current = pages[-1]
            elif line.startswith('+++ '):
                current = next(p for p in pages if p['file'] == line[4:].strip() + '.html')
            elif line:
                current['lines'].append(line)
    return pages

def inline(text):
    text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(text, quote=False))
    text = re.sub(r'\[([^\]]+)\]\((https://[^)\s]+)\)', r'<a href="\2" rel="noopener">\1</a>', text)
    return re.sub(r'\[([^\]]+)\]\(([A-Za-z0-9_-]+\.html(?:\?[A-Za-z0-9=&;_-]+)?)\)', r'<a href="/\2">\1</a>', text)

def render(lines):
    out, faq, list_tag = [], [], None
    def close():
        nonlocal list_tag
        if list_tag: out.append(f'</{list_tag}>'); list_tag = None
    for line in lines:
        numbered = re.match(r'\d+\. (.*)', line)
        if line.startswith('- ') or numbered:
            want = 'ol' if numbered else 'ul'
            if list_tag != want:
                close(); out.append(f'<{want}>'); list_tag = want
            out.append('<li>' + inline(numbered[1] if numbered else line[2:]) + '</li>')
            continue
        close()
        if line.startswith('### '): out.append(f'<h3>{inline(line[4:])}</h3>')
        elif line.startswith('## '): out.append(f'<h2>{inline(line[3:])}</h2>')
        elif line.startswith('@'):
            slug, why = [p.strip() for p in line[1:].split('|', 1)]
            name, icon, short = GAMES[slug]
            out.append(f'<div class="pg-pick"><span class="pg-icon" aria-hidden="true">{icon}</span><div><h3><a href="/{slug}.html">{name}</a></h3>'
                       f'<p>{inline(why)}</p><a class="pg-play" href="/{slug}.html">Play {name}</a></div></div>')
        elif line.startswith('! '):
            question, answer = [p.strip() for p in line[2:].split('|', 1)]
            out.append(f'<details class="pg-riddle"><summary>{inline(question)}</summary><p>{inline(answer)}</p></details>')
        elif line.startswith('? '):
            faq.append([p.strip() for p in line[2:].split('|', 1)])
        else: out.append(f'<p>{inline(line)}</p>')
    close()
    if faq:
        out.append('<h2>Questions people ask</h2>')
        out += [f'<h3>{inline(q)}</h3><p>{inline(a)}</p>' for q, a in faq]
    return ''.join(out)

def arcade_links():
    return ('<nav class="pg-arcade" aria-label="All arcade games"><h2>Every arcade game</h2><p>All free in your browser.</p><ul>'
            + ''.join(f'<li><a href="/{slug}.html"><span aria-hidden="true">{icon}</span><b>{name}</b><small>{short}</small></a></li>' for slug, (name, icon, short) in GAMES.items())
            + '</ul></nav>')

def insert(file, block):
    """Put a marked block before </main>, replacing any earlier copy."""
    path = ROOT / file
    text = path.read_text(encoding='utf-8')
    text = re.sub(r'<!--playguides-->.*?<!--/playguides-->', '', text, flags=re.S)
    assert '</main>' in text, file
    text = text.replace('</main>', f'<!--playguides-->{block}<!--/playguides--></main>', 1)
    path.write_text(text, encoding='utf-8', newline='\n')

def build(page):
    pages = load()
    css = '<link rel="stylesheet" href="/assets/play-guides.css">'
    for i, p in enumerate(pages):
        more = [pages[(i + step) % len(pages)] for step in (1, 2, 3, 5, 8, 13)]
        body = (css + f'<p class="r-breadcrumb"><a href="/">Home</a> / <a href="/{HUB}">Play guides</a></p>'
                f'<span class="r-eyebrow">{GROUPS[p["group"]]}</span><h1>{html.escape(p["heading"])}</h1>'
                + render(p['lines'])
                + '<h2>More guides</h2><ul class="pg-more">' + ''.join(f'<li><a href="/{m["file"]}">{html.escape(m["heading"])}</a></li>' for m in more) + '</ul>'
                + arcade_links()
                + f'<nav class="r-related" aria-label="Explore more games"><h2>Something else to try</h2><a href="/arcade.html">Word &amp; logic games</a><a href="/{HUB}">All play guides</a><a href="/daily.html">Daily Ten</a><a href="/categories.html">All games</a></nav>')
        page(p['file'], p['title'], p['description'], body, prose=True)
    hub = (css + '<p class="r-breadcrumb"><a href="/">Home</a> / Play guides</p><span class="r-eyebrow">TheQuizRealm</span><h1>Play guides: games, puzzles and answers</h1>'
           '<p>Looking for something to play, the answer to a puzzle or a better way to solve one? Pick a guide. Each one links straight to the games it mentions, all free in your browser.</p>')
    for number, group in enumerate(GROUPS):
        hub += f'<h2>{group}</h2><ul class="pg-hub">' + ''.join(
            f'<li><a href="/{p["file"]}"><b>{html.escape(p["heading"])}</b><small>{html.escape(p["description"])}</small></a></li>' for p in pages if p['group'] == number) + '</ul>'
    hub += arcade_links() + '<nav class="r-related" aria-label="Explore more games"><h2>Something else to try</h2><a href="/arcade.html">Word &amp; logic games</a><a href="/game-guides.html">Field notes</a><a href="/categories.html">All games</a></nav>'
    page(HUB, 'Play Guides: Free Games, Puzzles and Answers | TheQuizRealm', 'Guides to free browser games, brain teasers with answers and puzzle strategies, each linked to games you can play now.', hub, prose=True)
    featured = ''.join(f'<li><a href="/{p["file"]}">{html.escape(p["heading"])}</a></li>' for p in pages)
    for file in ('arcade.html', 'game-guides.html'):
        insert(file, f'<section class="r-section"><h2><a href="/{HUB}">Play guides</a></h2><p>What to play, puzzle answers and how to solve them.</p><ul style="columns:260px;line-height:2">{featured}</ul></section>')
    return [p['file'] for p in pages] + [HUB]

if __name__ == '__main__':
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(ROOT / 'tools'))
    import rebuild_site
    print(len(build(rebuild_site.page)), 'pages written')
