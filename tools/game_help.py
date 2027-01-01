"""Short instructions available before a round, without blocking the board."""
from html import escape
HELP={}
def add(slugs,how):
    for name in slugs.split():
        HELP[name]=how
add('apology-test delusion-test ick-test seduction-test vibe-check-test AVATAR_TRIBE cronenberg-match friendsperson quiz-gotham-villain quiz-xmas-persona quiz-xmas-songs TBBTPERSON STRANGER_PERSONA',
    'Choose the reply that sounds most like you. There are no wrong answers. Finish all the prompts to see your match.')
add('chemistry-sparks green-flag-duel midnight-dilemmas pillow-talk-test sensual-secrets',
    'Enter both names. Read whose turn it is and pass the phone before choosing. Keep each choice private until the game compares your answers.')
add('arcadereal','Read the stat above the first player. Decide whether the second player’s number is higher or lower. Keep your streak going.')
add('orbital-game','Look at the unlabelled map and pick what it shows from four choices. Play ten maps a round, with no timer. Zoom or drag the map to look closer.')
add('bollywood-frame-guesser pakistani-drama-guesser','Read the deliberately silly plot summary. Pick the title it describes, then check the reveal before moving on.')
add('british-comedy-quote-guesser quiz-xmas-quotes','Read the line, then pick where you think it comes from. Look for details that give away the speaker or scene.')
add('british-slang-word-ladder hinglish-word-ladder urdu-slang-word-ladder','Read the situation and work out which local expression fits. Use the choices or letters below the clue to give your answer.')
add('chroma-shift','Tap a tile to cycle its color. The tiles directly above, below, left and right change too. Use the target colors to plan your moves.')
add('color-mixer','Study the target color. Adjust the color controls to match it, then check your mix. Try changing just one color at a time.')
add('cricket-split-second pakistan-cricket-split-second uk-geography-split-second','Read the prompt and choose an answer before the timer runs out. Each new question starts a fresh countdown.')
add('cryptex','Make a five-letter guess. Use the clues about correct letters and positions to narrow down the hidden word on your next try.')
add('crossword mini-crossword','Select a clue or square, then type the answer one letter at a time. Use letters from crossing words to help fill the grid.')
add('desi-red-flag-duel rishta-auntie-red-flag uk-royalty-red-flag-duel','Read the situation, choose your verdict and check the explanation before the next round.')
add('euro-history-trivia2 factorfiction','Read each statement and decide whether it’s true or false. Check the explanation before you continue.')
add('European-History two-truths-trap','Read all three statements. Two are true. Pick the one you think is false and read the explanation.')
add('fusion-core','Choose a difficulty, then fill the slots with colors. Submit your guess and use the feedback to work out the secret pattern.')
add('hangman','Choose a topic. Tap or type one letter at a time. Reveal the entire word or phrase before six incorrect guesses.')
add('indian-epics-cryptex indus-valley-cryptex premier-league-legends-cryptex premier-league-legends','Read the clues and identify the person, place or term they describe. Give your answer using the choices or letters provided.')
add('intuition-engine','Read both options and predict how other people would answer. Set your prediction, lock it in and compare it with the game’s estimate.')
add('knot-garden','Drag the dots apart until none of the connecting lines cross. Start with the dot linked to the most lines.')
add('mathsprint','Pick the correct answer to each sum before time runs out. Solve as many as you can before the clock reaches zero.')
add('lumina-valley vektor-cyberpath-logic','Tap a mirror to rotate it. Follow the beam from its starting point and redirect it into the target.')
add('minigames','Set up two teams and a timer. Only the artist should see the secret word. Draw it for your team, record whether they guessed it and swap turns.')
add('nexus','Select four words with something in common, then press Submit. Find all four groups before you run out of mistakes.')
add('odd-one-out','Look for the rule that most items share. Choose the item that breaks it, then check why it’s different.')
add('paradox-duel','Enter both names. Take turns making your case for the side you’re given. Vote for the stronger argument after each debate.')
add('rank-it','Drag the items into your preferred order. Put your top choice first, then confirm the ranking to see your result.')
add('resonance-puzzle','Adjust the controls until your wave lines up with the target. Compare the spacing and height of the peaks as you go.')
add('roy-game','Read each event and choose what happens next. Your decisions shape how the story ends.')
add('spelling','Tap letters in order to form a word, then submit it. Find enough different words to advance to the next level.')
add('split-screen-trivia','Place the phone between two players. Each player uses their own half of the screen. Race to choose the right answer.')
add('Splitsecond','Sort each item into the correct category before time runs out. Watch the category labels as you play.')
add('squad-builder','Select a formation. Choose a position on the pitch, then pick a player for it. Fill the lineup and compare your squad rating.')
add('syria-cradle-crucible','Choose elements to combine and test your combination. Use the discovery clues to find more recipes.')
add('syria-ebla-cryptogram','Study the symbols and their letter clues. Fill the empty spaces to uncover the hidden word.')
add('syria-norias-navigator','Tap pipe pieces to rotate them. Connect the water supply to the wheel with a continuous path.')
add('syria-silk-road-bazaar','Read the trade offer and check your supplies. Choose what to trade while keeping enough for the rest of the journey.')
add('syria-spice-scale','Add spices in small amounts until the scale reaches the target. Check the total, then confirm the blend.')
add('syria-umayyad-mosaic','Study the picture before the tiles turn. Tap each tile to rotate it until the original mosaic is restored.')
add('tango-logic','Fill each row and column with equal numbers of suns and moons. Avoid three identical symbols in a row and follow the marks between cells.')
add('tic-tac-toe-trivia','Take turns choosing a square and answering a question to claim it. Make a line of three across, down or diagonally to win.')
add('timeline-history','Match each event with its date. Select the event and choose its place on the timeline. Check your answers when every slot is filled.')
add('trivia-auction','Bid how many answers you can give for the topic. The winning bidder must name that many before time runs out.')
add('tug-of-war-trivia','Take turns answering the questions. Each correct answer pulls the rope toward your side. Pull it past the winning line.')
add('which-came-first','Choose the earlier event in each pair. The dates appear after you choose. Complete ten pairs to see your score.')
add('word-ladder','Change one letter at a time to make a new word. Enter each word and press Enter. Reach the target with as few changes as possible.')
def help_bar(name):
    if name in {'random','real-timeline','rick-and-morty-visuals','syria-interactive-map','british-slang-and-culture-audit'}:return ''
    text=HELP.get(name,'Read the question and choose one answer. Check your result, then continue to the next question. Finish the round to see your score.')
    return f'<details class="night-help"><summary>How to play</summary><p>{escape(text)}</p></details>'
