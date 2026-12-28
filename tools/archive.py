"""Keep archive URLs, art and gameplay. Normalize visible names and controls at build time."""
import re
from itertools import count

LIGHT = set('''arcadereal article-aesthetic-history article-generational-slang article-glacier
article-geography-travelers article-kahoot-vs-jackbox-vs-quizrealm article-mandela-effect
article-office-vs-parks british-slang-word-ladder british-literature-and-authors-trivia
british-slang-and-culture-audit challenge-damascus challenge-aleppo ick-test knot-garden
lifestyle-blog lumina-valley psychology-of-trivia-and-gaming real-madrid-stadium
real-player-analysis real-madrid-quiz real-timeline uk-food-and-drink-trivia vibe-check-test'''.split())
READING=set('''accessibility-contrast how-well-do-you-know-me-couples-game indoor-date-night-games-for-couples
lifestyle-blog multiverse-sci-fi-lore-hub nostalgia-loops-2026 psychology-of-hues psychology-of-trivia-and-gaming
real-madrid-future real-madrid-history real-madrid-kits real-madrid-stadium real-madrid-The-kings-of-europe
real-player-analysis Sacred-Ground seduction-archetypes social-strategy the-knowledge-vault vault-hub'''.split())
NAMES={
    'word-ladder':('NEON LADDER','Word Ladder'), 'mini-crossword':('VORTEX CROSS','Mini Crossword'),
    'crossword':('CATEGORY CROSSWORD','Crossword 15×15'), 'tango-logic':('SOLAR GRID','Tango Logic'),
    'nexus':('NEXUS GRID','Nexus Grid'), 'cryptex':('CRYPTEX','Cryptex'),
    'split-screen-trivia':('Split-Screen Snap','Split-Screen Trivia'),
    'two-truths-trap':('TWO TRUTHS & A TRAP','Two Truths Trap'),
    'mind-blowers':('MIND BLOWERS','Mind Blowers'), 'odd-one-out':('ODD ONE OUT','Odd One Out'),
    'timeline-history':('HISTORY TIMELINE','History Timeline')
}
def archive(stem,text,view):
    if stem in READING:
        view='reading'
    if stem in NAMES:
        old,new=NAMES[stem]
        text=re.sub(r'<h1\b[^>]*>.*?</h1>',lambda m:m[0].replace(old,new),text,count=1,flags=re.S|re.I)
    if stem=='word-ladder':
        text=text.replace('>Lexicon Bridge<','>Word games<').replace('>Target Destination<','>Target word<')
    if stem=='best-2-player-trivia-games':
        text=text.replace('href="/duel.html" class="btn-3d btn-cyan','href="/group-hub.html" class="btn-3d btn-cyan')
        text=re.sub(r'While our games are heavily optimized[^<]+<strong>Network Link</strong>.*?</a>\.',
                    'To play remotely, open the <a href="/group-hub.html">group hub</a> and host a trivia room. Share the four-letter code with your players. For two players sharing a screen, <a href="/duel.html">start a duel</a>.',text,flags=re.S)
        text=text.replace('Access The Multiplayer Hub','Host or join a room').replace('Open Multiplayer Hub','Host or join a room')
    if stem=='100-bollywood-trivia-questions':
        text=re.sub(r'\b100 (?=(?:Essential|essential|Bollywood|questions))','16 ',text)
        text=text.replace('four distinct eras and difficulty tiers','three rounds').replace('Play The Visual Engine','Play the Bollywood game')
        numbers=count(1)
        text=re.sub(r'(<span class="q-num">)\d+',lambda m:m[1]+f'{next(numbers):02}',text)
    text=re.sub(r'(<body\b[^>]*?) data-archive="[^"]+" data-paper="[^"]+"',r'\1',text,1,flags=re.I)
    text=re.sub(r'<body\b',f'<body data-archive="{stem}" data-paper="{"light" if stem in LIGHT else "dark"}"',text,1,flags=re.I)
    return text,view
