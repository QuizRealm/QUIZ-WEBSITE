"""Generate original sliding traffic layouts and measure minimum slides."""
from collections import deque
from pathlib import Path
import json
import random

rng=random.Random(9204)

def layout(count):
    cars=[(12,1,2)]
    used={12,13}
    for _ in range(90):
        step=rng.choice([1,6])
        size=rng.choice([2,2,2,3])
        start=rng.randrange(36)
        if step==1 and (start%6+size>6 or start//6==2):
            continue
        slots={start+i*step for i in range(size)}
        if max(slots)>35 or used & slots:
            continue
        cars.append((start,step,size))
        used.update(slots)
        if len(cars)==count:
            break
    return cars

def shortest(cars,limit):
    start=tuple(a for a,d,k in cars)
    props=[(d,k,35 if d==6 else a//6*6+5,0 if d==6 else a//6*6) for a,d,k in cars]
    queue=deque([(start,0)])
    seen={start}
    while queue and len(seen)<15000:
        state,depth=queue.popleft()
        if depth>=limit:
            return
        busy={p+i*props[j][0] for j,p in enumerate(state) for i in range(props[j][1])}
        for j,p in enumerate(state):
            d,k,hi,lo=props[j]
            for sign in (-1,1):
                q=p
                while True:
                    q+=sign*d
                    edge=q if sign<0 else q+(k-1)*d
                    if edge<lo or edge>hi or edge>=36 or edge in busy:
                        break
                    if j==0 and q==16:
                        return depth+1
                    nxt=state[:j]+(q,)+state[j+1:]
                    if nxt not in seen:
                        seen.add(nxt)
                        queue.append((nxt,depth+1))

if __name__=='__main__':
    levels=[]
    seen=set()
    counts={n:0 for n in range(2,12)}
    while len(levels)<100:
        cars=layout(rng.randint(6,13))
        if not any(d==6 and a%6>=2 and a//6<=2<a//6+k for a,d,k in cars):
            continue
        par=shortest(cars,11)
        key=tuple(sorted(cars))
        if par and counts[par]<10 and key not in seen:
            seen.add(key)
            counts[par]+=1
            levels.append(dict(cars=cars,par=par))
            if len(levels)%10==0:
                print(counts,flush=True)
    levels.sort(key=lambda b:b['par'])
    Path('assets/rush-levels.js').write_text('window.ArcadeLevels = '+json.dumps({'rush-hour-escape':levels},separators=(',',':'))+';\n',encoding='utf8')
