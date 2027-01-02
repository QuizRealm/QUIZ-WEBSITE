"""Build the two fixed campaigns. Run directly to regenerate the checked-in level data."""
from itertools import permutations
from pathlib import Path
import json
import random

rng = random.Random(39101)

def witnesses(level):
    size = 3 + level // 25
    orders = list(permutations(range(size)))
    answer = rng.choice(orders)
    # A clue refers to a person and either a time slot or another person.
    clues = []
    for a in range(size):
        for b in range(size):
            if a != b:
                clues.append(('before', a, b))
                if level >= 10:
                    clues.append(('next', a, b))
                if level >= 25 and a < b:
                    clues.append(('apart', a, b))
                    clues.append(('beside', a, b))
            if level < 50 or b in (0, size-1):
                clues.append(('at', a, b))
            clues.append(('out', a, b))
    def holds(clue, order):
        kind, a, b = clue
        x, y = order[a], order[b]
        return {'before': x < y, 'next': x+1 == y, 'apart': abs(x-y)>1,
                'beside': abs(x-y)==1, 'at': x==b, 'out': x!=b}[kind]
    candidates = [c for c in clues if holds(c, answer)]
    while True:
        rng.shuffle(candidates)
        chosen = []
        left = orders
        for c in candidates:
            if c[0]=='at' and (level>=50 or any(k=='at' for k,_,_ in chosen)):
                continue
            remaining = [o for o in left if holds(c,o)]
            if len(remaining)<len(left):
                chosen.append(c)
                left = remaining
            if len(left)==1:
                break
        if len(left)!=1:
            continue
        for c in chosen.copy():
            if sum(all(holds(k,o) for k in chosen if k!=c) for o in orders)==1:
                chosen.remove(c)
        if len(chosen)>=size-1:
            return dict(clues=chosen,answer=answer)

def glass(size):
    # Reverse only transfers that a legal forward pour will undo exactly.
    while True:
        tubes = [[i]*4 for i in range(size)]+[[],[]]
        steps = []
        seen = set()
        for _ in range(size*5):
            options = []
            for i, src in enumerate(tubes):
                if not src:
                    continue
                for j, dest in enumerate(tubes):
                    if i==j or len(dest)==4 or (dest and src and dest[-1]==src[-1]):
                        continue
                    for n in range(1,min(len(src),4-len(dest))+1):
                        if src[-n]!=src[-1]:
                            break
                        if len(src)>n and src[-n-1]!=src[-1]:
                            continue
                        if not dest and len(src)==n:
                            continue
                            continue
                        trial = tubes.copy()
                        trial[i],trial[j] = src[:-n],dest+src[-n:]
                        key=tuple(sorted(map(tuple,trial)))
                        if key not in seen:
                            options.append((trial,key,[j,i]))
            if not options:
                break
            best = max(sum(len(set(t)) for t in o[0]) - 2*sum(0<len(t)<4 for t in o[0]) for o in options)
            favored = [o for o in options if sum(len(set(t)) for t in o[0])-2*sum(0<len(t)<4 for t in o[0]) == best]
            tubes,key,pair = rng.choice(favored)
            seen.add(key)
            steps.append(pair)
            if all(len(set(t))>1 for t in tubes if t) and tubes.count([])==2 and len(steps)>=size*2:
                break
        # Pack into full bottles by starting with two empty bottles in reverse.
        if all(len(t)==4 and len(set(t))>1 for t in tubes if t) and tubes.count([])==2 and len(steps)>=size*2:
            return dict(tubes=tubes,steps=steps[::-1])

if __name__=='__main__':
    data = {}
    for key in ['the-witness-board','glassworks']:
        levels = []
        seen = set()
        for i in range(100):
            if i%10==0:print(key,i,flush=True)
            while True:
                entry = witnesses(i) if key=='the-witness-board' else glass(3+i//20)
                fingerprint = tuple(sorted(entry['clues'])) if 'clues' in entry else tuple(sorted(map(tuple,entry['tubes'])))
                if fingerprint not in seen:
                    seen.add(fingerprint)
                    levels.append(entry)
                    break
        data[key]=levels
    Path('assets/duo-levels.js').write_text('window.ArcadeLevels = '+json.dumps(data,separators=(',',':'))+';\n',encoding='utf-8')
