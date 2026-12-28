"""Translate old controls and status messages without rewriting article copy or code."""
import re
LABELS={
'Initialize Rematch':'Play again','Initialize Level 1':'Start level 1','Initialize Match':'Start match',
'Initialize Quiz':'Start quiz','Re-Initialize':'Try again','Initialize':'Start','Initialize System':'Play now',
'Run Diagnostics':'Start quiz','Diagnostic Complete':'Your results','Diagnostics Complete':'Your results',
'Play Engine':'Play now','Play Visual Engine':'Play picture quiz','Start The Engine':'Play now',
'Interactive Date Night Module':'Date night game','Private Local Engine':'Played on this device',
'Viral Text Engine':'Guess the movie','Fact or Fiction Engine':'Fact or Fiction','Chroma Shift Engine':'Chroma Shift',
'Extreme Pressure Engine':'Beat the clock','Cricket Split-Second Trivia Engine':'Cricket Split-Second Trivia',
'How to Master the Split-Second Engine':'How to play Split-Second','Query Sequence':'Questions',
'Initializing DNA Sequence...':'Getting ready…','Run New Simulation':'Play again',
'Sequence decrypted successfully.':'You cracked the code!','The Cultural Compatibility Matrix':'How well do you match?',
'Linguistic Diagnostic':'Language quiz','Desi Dating Diagnostics':'Desi dating quiz',
'Transmit Coordinates':'Submit guess','Transmission Log':'Your guesses','The Intuition Engine':'Trust Your Instincts',
'Intuition Engine':'Trust Your Instincts','Calibrating Your Worldview':'Finding your result…',
'Rapid Analytics Engine':'Quick quiz','No legends decrypted yet...':'No players guessed yet.',
'Legend Decrypted!':'Player guessed!','Global Database':'All topics','Simulation Complete':'Round complete',
'The Roast Engine:':'Your roast','Calibrating...':'Getting ready…',
'Calibration complete. Frequencies are perfectly synchronized.':'You matched the sounds!',
'ENTER SIMULATION':'Play now','Scanning multiversal entry point...':'Getting ready…',
'Simulation Concluded':'Game over','Detailed overview data populated via matrix.':'See your results below.',
'ANALYZING SOCIAL CUES...':'Finding your result…','Please wait while we calibrate your sarcasm levels.':'How sarcastic are you?',
'Decrypt Data':'Reveal answer','Select Database':'Choose a topic','Decrypting...':'Checking…',
'Historical Sequence Verified':'You got the order right!','Logic Module':'Logic puzzle',
'Loading sequence...':'Getting ready…','Analyzing...':'Finding your result…',
'Done testing your hive-mind synchronization? Explore other brain teasers in our lobby:':'Try another brain teaser.',
'Mosaic Matrix':'Mosaic Memory','Rick and Morty: Visual Database | Premium Archive':'Rick and Morty Picture Quiz',
'Roy: A Life Well Lived | Multiverse Simulation':'Roy: A Life Well Lived | Story Game',
'The Multiverse, Sci-Fi Lore & The Simulation Hypothesis':'The Multiverse, Sci-Fi Lore & The Simulation Hypothesis',
'Run Simulation':'Play now','Boot System':'Play now','Engage Protocol':'Start game'
}
labels={k.casefold():v for k,v in LABELS.items()}
pattern=re.compile(r'<(?:script|style)\b[^>]*>.*?</(?:script|style)>|<[^>]+>|[^<]+',re.S|re.I)
def plain(text):
    def edit(m):
        part=m[0]
        if part.startswith('<'):return part
        key=part.strip().casefold()
        if key in labels:return part.replace(part.strip(),labels[key])
        return part
    return pattern.sub(edit,text)
